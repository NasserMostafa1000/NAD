<?php

namespace App\Business\Services;

use App\Business\Exceptions\ApiException;
use App\Business\Support\Time;
use App\Data\Models\Customer;
use App\Data\Models\Order;
use App\Data\Models\OrderEvent;
use App\Data\Models\OrderToken;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Str;

class CustomerOrderService
{
    private const MAX_PHONES = 3;

    public function __construct(
        private readonly DeviceBootstrapService $bootstrap,
        private readonly BranchClockService $clock,
    ) {
    }

    public function config(): array
    {
        return [
            'vapid_public_key' => (string) config('nad.vapid_public_key', ''),
            'reverb' => config('nad.reverb'),
        ];
    }

    /** Hash the QR token and find a usable order token (404 unknown, 410 expired/revoked). */
    public function resolveToken(string $plainToken): OrderToken
    {
        if (! preg_match('/^[0-9A-Za-z]{22}$/', $plainToken)) {
            throw ApiException::make('not_found', 'Order not found.', 404);
        }

        $token = OrderToken::query()->with('order')->where('token_hash', hash('sha256', $plainToken))->first();
        if (! $token || ! $token->order) {
            throw ApiException::make('not_found', 'Order not found.', 404);
        }

        if (! $token->isUsable()) {
            throw ApiException::make('token_expired', 'This QR code has expired.', 410);
        }

        return $token;
    }

    public function getOrder(string $plainToken, ?string $customerKey, ?string $preferredLocale): array
    {
        $token = $this->resolveToken($plainToken);

        if ($token->first_scanned_at === null) {
            $token->forceFill(['first_scanned_at' => now()])->save();
        }

        return $this->present($token->order, $this->findCustomer($customerKey), $preferredLocale);
    }

    /** @return array{customer_key: ?string, order: array} */
    public function linkPhone(string $plainToken, string $platform, ?string $locale, ?string $customerKey): array
    {
        $token = $this->resolveToken($plainToken);
        $order = $token->order;

        $issuedKey = null;

        $customer = DB::transaction(function () use ($order, $platform, $locale, $customerKey, &$issuedKey) {
            Order::query()->where('id', $order->id)->lockForUpdate()->first();

            $customer = $this->findCustomer($customerKey);
            if (! $customer) {
                $issuedKey = Str::random(48);
                $customer = Customer::query()->create([
                    'public_id' => (string) Str::ulid(),
                    'key_hash' => hash('sha256', $issuedKey),
                    'platform' => $platform,
                    'locale' => $locale ?: 'en',
                    'first_seen_at' => now(),
                    'last_seen_at' => now(),
                ]);
            } else {
                $customer->forceFill(['last_seen_at' => now(), 'locale' => $locale ?: $customer->locale])->save();
            }

            $already = DB::table('order_customer')
                ->where('order_id', $order->id)->where('customer_id', $customer->id)->exists();

            if (! $already) {
                if (DB::table('order_customer')->where('order_id', $order->id)->count() >= self::MAX_PHONES) {
                    throw ApiException::make('order_link_limit', 'This order already has 3 phones linked.', 409);
                }

                DB::table('order_customer')->insert([
                    'order_id' => $order->id,
                    'customer_id' => $customer->id,
                    'platform' => $platform,
                    'linked_at' => now(),
                ]);

                if ($order->linked_at === null) {
                    DB::table('orders')->where('id', $order->id)->update(['linked_at' => now(), 'updated_at' => now()]);
                }

                OrderEvent::query()->create([
                    'order_id' => $order->id,
                    'type' => 'linked',
                    'customer_id' => $customer->id,
                    'meta' => ['platform' => $platform],
                    'occurred_at' => now(),
                    'created_at' => now(),
                ]);
            }

            return $customer;
        });

        return [
            'customer_key' => $issuedKey,
            'order' => $this->present($order->fresh(), $customer, $locale),
        ];
    }

    /** Stores the target; real APNs / Live Activity / Web Push delivery is not wired yet. */
    public function addPushTarget(string $plainToken, ?string $customerKey, array $data): void
    {
        $token = $this->resolveToken($plainToken);
        $order = $token->order;
        $customer = $this->requireLinkedCustomer($order, $customerKey);

        $channel = $data['channel'];
        $match = ['order_id' => $order->id, 'customer_id' => $customer->id, 'channel' => $channel];
        if ($channel === 'web_push') {
            $match['endpoint'] = $data['endpoint'];
            $values = ['p256dh' => $data['keys']['p256dh'], 'auth' => $data['keys']['auth']];
        } else {
            $match['token'] = $data['token'];
            $values = ['environment' => $data['environment']];
        }

        $exists = DB::table('push_targets')->where($match)->exists();
        if ($exists) {
            DB::table('push_targets')->where($match)->update($values + ['revoked_at' => null, 'updated_at' => now()]);
        } else {
            DB::table('push_targets')->insert($match + $values + ['created_at' => now(), 'updated_at' => now()]);
        }

        if ($order->status === 'called') {
            Log::info('nad.push.stub: ready alert to new target', ['order' => $order->public_id, 'channel' => $channel]);
        }
    }

    /** @return array{serial: string, apple_pkpass_url: ?string, google_save_url: ?string} */
    public function getWalletCard(string $plainToken, ?string $customerKey, string $platform): array
    {
        $token = $this->resolveToken($plainToken);
        $order = $token->order;
        $order->loadMissing('venue.settings', 'venue.subscription.plan');

        if (! ($order->venue->settings?->offer_wallet ?? true)) {
            throw ApiException::make('wallet_disabled', 'This venue does not offer a Wallet card.', 403);
        }

        $customer = $this->requireLinkedCustomer($order, $customerKey);
        $venueId = $order->venue->subscription?->plan?->branded_wallet ? $order->venue_id : null;

        $pass = DB::table('wallet_passes')
            ->where('customer_id', $customer->id)->where('platform', $platform)
            ->where(fn ($q) => $venueId ? $q->where('venue_id', $venueId) : $q->whereNull('venue_id'))
            ->first();

        if (! $pass) {
            $serial = null;
            do {
                $serial = strtoupper(Str::random(4).'-'.Str::random(4));
            } while (DB::table('wallet_passes')->where('serial', $serial)->exists());

            DB::table('wallet_passes')->insert([
                'customer_id' => $customer->id,
                'venue_id' => $venueId,
                'platform' => $platform,
                'serial' => $serial,
                'version' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        } else {
            $serial = $pass->serial;
        }

        // Stubs: real .pkpass signing / Google Wallet JWT are not implemented.
        return [
            'serial' => $serial,
            'apple_pkpass_url' => $platform === 'apple'
                ? URL::temporarySignedRoute('customer.wallet.pkpass', now()->addMinutes(10), ['serial' => $serial])
                : null,
            'google_save_url' => $platform === 'google'
                ? 'https://pay.google.com/gp/v/save/stub-'.$serial
                : null,
        ];
    }

    /** Authorise a private-order.{publicId} channel for the page holding the order token. */
    public function authorizeChannel(string $plainToken, string $channelName, string $socketId): array
    {
        $token = $this->resolveToken($plainToken);

        if ($channelName !== 'private-order.'.$token->order->public_id) {
            throw ApiException::make('forbidden', 'Token does not match the channel.', 403);
        }

        // Stub: real Pusher/Reverb HMAC signing is added with Reverb.
        $secret = (string) config('app.key');

        return ['auth' => config('nad.reverb.key', '').':'.hash_hmac('sha256', $socketId.':'.$channelName, $secret)];
    }

    // ------------------------------------------------------------------ helpers

    public function present(Order $order, ?Customer $customer, ?string $preferredLocale): array
    {
        $order->loadMissing('branch', 'venue.settings', 'venue.subscription.plan');
        $venue = $order->venue;
        $settings = $venue->settings;
        $branded = (bool) $venue->subscription?->plan?->custom_branding;

        $mode = $settings?->customer_locale_mode ?? 'auto';
        $locale = in_array($mode, ['en', 'ar'], true) ? $mode : ($customer?->locale ?: ($preferredLocale === 'ar' ? 'ar' : 'en'));

        $hasCard = $customer
            ? DB::table('wallet_passes')->where('customer_id', $customer->id)->whereNull('removed_at')->exists()
            : false;

        return [
            'id' => $order->public_id,
            'number' => (string) $order->number,
            'status' => $order->status,
            'call_count' => (int) $order->call_count,
            'created_at' => Time::iso($order->created_at),
            'called_at' => Time::iso($order->last_called_at),
            'completed_at' => Time::iso($order->completed_at),
            'cancelled_at' => Time::iso($order->cancelled_at),
            'timezone' => $this->clock->timezone($order->branch),
            'locale' => $locale,
            'branding' => $this->bootstrap->branding($venue, $branded),
            'branch_name' => $order->branch->name_en,
            'offer_wallet' => (bool) ($settings?->offer_wallet ?? true),
            'has_wallet_card' => $hasCard,
        ];
    }

    private function findCustomer(?string $customerKey): ?Customer
    {
        if (! $customerKey) {
            return null;
        }

        return Customer::query()->where('key_hash', hash('sha256', $customerKey))->first();
    }

    private function requireLinkedCustomer(Order $order, ?string $customerKey): Customer
    {
        $customer = $this->findCustomer($customerKey);
        $linked = $customer && DB::table('order_customer')
            ->where('order_id', $order->id)->where('customer_id', $customer->id)->exists();

        if (! $customer || ! $linked) {
            throw ApiException::make('customer_key_required', 'A valid customer key for this order is required.', 401);
        }

        return $customer;
    }
}
