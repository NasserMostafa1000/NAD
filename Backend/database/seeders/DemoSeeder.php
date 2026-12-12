<?php

namespace Database\Seeders;

use App\Data\Models\Branch;
use App\Data\Models\DailyBranchStat;
use App\Data\Models\DevicePairingCode;
use App\Data\Models\Invoice;
use App\Data\Models\Order;
use App\Data\Models\OrderEvent;
use App\Data\Models\Plan;
use App\Data\Models\Staff;
use App\Data\Models\Subscription;
use App\Data\Models\User;
use App\Data\Models\Venue;
use App\Data\Models\VenueSetting;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DemoSeeder extends Seeder
{
    public function run(): void
    {
        $demo = config('nad.demo');

        DB::transaction(function () use ($demo) {
            $basic = Plan::query()->firstOrCreate(
                ['code' => 'basic'],
                [
                    'name_en' => 'Basic',
                    'name_ar' => 'أساسي',
                    'price_per_branch_year' => 1900,
                    'currency' => 'AED',
                    'custom_branding' => false,
                    'branded_wallet' => false,
                    'custom_welcome' => false,
                    'can_hide_powered_by' => false,
                    'history_months' => 6,
                    'trial_days' => 14,
                    'is_active' => true,
                    'sort' => 1,
                ]
            );

            $branded = Plan::query()->updateOrCreate(
                ['code' => 'branded'],
                [
                    'name_en' => 'Branded',
                    'name_ar' => 'بهويتك',
                    'price_per_branch_year' => 2900,
                    'currency' => 'AED',
                    'custom_branding' => true,
                    'branded_wallet' => true,
                    'custom_welcome' => true,
                    'can_hide_powered_by' => true,
                    'history_months' => 12,
                    'trial_days' => 14,
                    'is_active' => true,
                    'sort' => 2,
                ]
            );

            $owner = User::query()->updateOrCreate(
                ['email' => $demo['owner']['email']],
                [
                    'name' => $demo['owner']['name'],
                    'password' => Hash::make($demo['owner']['password']),
                    'locale' => 'en',
                    'is_platform_admin' => false,
                    'email_verified_at' => now(),
                ]
            );

            $admin = User::query()->updateOrCreate(
                ['email' => $demo['admin']['email']],
                [
                    'name' => $demo['admin']['name'],
                    'password' => Hash::make($demo['admin']['password']),
                    'locale' => 'en',
                    'is_platform_admin' => true,
                    'email_verified_at' => now(),
                ]
            );

            $venue = Venue::query()->updateOrCreate(
                ['slug' => $demo['venue']['slug']],
                [
                    'public_id' => (string) Str::ulid(),
                    'name_en' => $demo['venue']['name_en'],
                    'name_ar' => $demo['venue']['name_ar'],
                    'brand_color' => $demo['venue']['brand_color'],
                    'timezone' => 'Asia/Dubai',
                    'status' => 'active',
                    'show_powered_by' => true,
                ]
            );

            $venue->users()->syncWithoutDetaching([
                $owner->id => ['role' => 'owner'],
            ]);

            VenueSetting::query()->updateOrCreate(
                ['venue_id' => $venue->id],
                [
                    'qr_ttl_minutes' => 240,
                    'number_reset_daily' => true,
                    'number_reset_time' => '04:00:00',
                    'call_again_reminder_seconds' => 120,
                    'auto_complete_minutes' => 15,
                    'ready_sound' => 'chime',
                    'customer_locale_mode' => 'auto',
                    'offer_wallet' => true,
                    'welcome_message_en' => 'Welcome back! Your card is ready.',
                    'welcome_message_ar' => 'أهلاً بعودتك. بطاقتك جاهزة.',
                    'wallet_show_visits' => true,
                    'wallet_show_last_visit' => true,
                    'wallet_show_member_since' => false,
                    'notify_tablet_offline' => true,
                    'notify_daily_summary' => true,
                    'notify_wait_above_minutes' => null,
                ]
            );

            $subscription = Subscription::query()->updateOrCreate(
                ['venue_id' => $venue->id, 'status' => 'active'],
                [
                    'plan_id' => $branded->id,
                    'branches_allowed' => 5,
                    'starts_on' => now()->subMonths(2)->toDateString(),
                    'ends_on' => now()->addYear()->toDateString(),
                    'auto_renew' => true,
                    'payment_method' => 'card',
                    'gateway' => 'manual',
                ]
            );

            Invoice::query()->updateOrCreate(
                ['number' => 'INV-0012'],
                [
                    'venue_id' => $venue->id,
                    'subscription_id' => $subscription->id,
                    'period_start' => now()->subYear()->toDateString(),
                    'period_end' => now()->toDateString(),
                    'branches' => 2,
                    'subtotal' => 5800,
                    'vat' => 0,
                    'total' => 5800,
                    'currency' => 'AED',
                    'status' => 'paid',
                    'issued_at' => now()->subDays(20),
                    'paid_at' => now()->subDays(18),
                ]
            );

            Invoice::query()->updateOrCreate(
                ['number' => 'INV-0007'],
                [
                    'venue_id' => $venue->id,
                    'subscription_id' => $subscription->id,
                    'period_start' => now()->subYears(2)->toDateString(),
                    'period_end' => now()->subYear()->toDateString(),
                    'branches' => 1,
                    'subtotal' => 2900,
                    'vat' => 0,
                    'total' => 2900,
                    'currency' => 'AED',
                    'status' => 'paid',
                    'issued_at' => now()->subYear()->subDays(5),
                    'paid_at' => now()->subYear()->subDays(3),
                ]
            );

            $main = Branch::query()->updateOrCreate(
                ['venue_id' => $venue->id, 'name_en' => $demo['branch_main']],
                [
                    'public_id' => (string) Str::ulid(),
                    'city' => 'Dubai',
                    'address' => 'Dubai, UAE',
                    'status' => 'active',
                    'next_order_number' => 142,
                    'current_business_date' => now('Asia/Dubai')->toDateString(),
                    'latitude' => 25.2048,
                    'longitude' => 55.2708,
                ]
            );

            $downtown = Branch::query()->updateOrCreate(
                ['venue_id' => $venue->id, 'name_en' => $demo['branch_downtown']],
                [
                    'public_id' => (string) Str::ulid(),
                    'city' => 'Dubai',
                    'address' => 'Downtown Dubai',
                    'status' => 'active',
                    'next_order_number' => 40,
                    'current_business_date' => now('Asia/Dubai')->toDateString(),
                    'latitude' => 25.1972,
                    'longitude' => 55.2744,
                ]
            );

            $pin = (string) $demo['staff_pin'];

            $omar = Staff::query()->updateOrCreate(
                ['venue_id' => $venue->id, 'name' => $demo['staff_manager_name']],
                [
                    'role' => 'shift_manager',
                    'pin_hash' => Hash::make($pin),
                    'all_branches' => true,
                    'is_active' => true,
                    'failed_pin_attempts' => 0,
                    'locked_until' => null,
                ]
            );

            Staff::query()->updateOrCreate(
                ['venue_id' => $venue->id, 'name' => $demo['staff_barista_name']],
                [
                    'role' => 'barista',
                    'pin_hash' => Hash::make($pin),
                    'all_branches' => true,
                    'is_active' => true,
                    'failed_pin_attempts' => 0,
                    'locked_until' => null,
                ]
            );

            $pairingCode = strtoupper((string) $demo['pairing_code']);
            DevicePairingCode::query()->updateOrCreate(
                ['code_hash' => hash('sha256', $pairingCode)],
                [
                    'branch_id' => $main->id,
                    'created_by_user_id' => $owner->id,
                    'expires_at' => now()->addDays(7),
                    'used_at' => null,
                    'device_id' => null,
                    'created_at' => now(),
                ]
            );

            $today = now('Asia/Dubai')->toDateString();
            Order::query()->where('venue_id', $venue->id)->where('business_date', $today)->delete();

            $samples = [
                ['131', 'completed', 1, 6 * 60, 2 * 60],
                ['132', 'called', 1, null, null],
                ['133', 'completed', 1, 3 * 60, 6 * 60],
                ['134', 'completed', 2, 5 * 60, 1 * 60],
                ['135', 'cancelled', 0, null, null],
                ['136', 'completed', 1, 4 * 60, 3 * 60],
                ['137', 'called', 1, null, null],
                ['138', 'completed', 1, 8 * 60, 2 * 60],
                ['139', 'cancelled', 0, null, null],
                ['140', 'completed', 1, 2 * 60, 4 * 60],
                ['141', 'completed', 2, 7 * 60 + 10, 5 * 60 + 2],
            ];

            $hourCounts = [];
            foreach ($samples as $i => [$number, $status, $calls, $wait, $pickup]) {
                $created = now('Asia/Dubai')->setTime(9 + ($i % 8), 10 + $i, 0)->utc();
                $hour = (int) $created->copy()->timezone('Asia/Dubai')->format('G');
                $hourCounts[$hour] = ($hourCounts[$hour] ?? 0) + 1;

                $order = Order::query()->create([
                    'public_id' => (string) Str::ulid(),
                    'venue_id' => $venue->id,
                    'branch_id' => $i % 2 === 0 ? $main->id : $downtown->id,
                    'business_date' => $today,
                    'number' => $number,
                    'status' => $status,
                    'source' => 'typed',
                    'call_count' => $calls,
                    'created_by_staff_id' => $omar->id,
                    'linked_at' => $status !== 'cancelled' && $i % 3 !== 0 ? $created->copy()->addSeconds(20) : null,
                    'first_called_at' => $wait !== null ? $created->copy()->addSeconds($wait) : ($status === 'called' ? $created->copy()->addMinutes(5) : null),
                    'last_called_at' => $wait !== null ? $created->copy()->addSeconds($wait + max(0, ($calls - 1) * 60)) : ($status === 'called' ? $created->copy()->addMinutes(5) : null),
                    'completed_at' => $status === 'completed' ? $created->copy()->addSeconds(($wait ?? 0) + ($pickup ?? 0)) : null,
                    'completed_by_staff_id' => $status === 'completed' ? $omar->id : null,
                    'cancelled_at' => $status === 'cancelled' ? $created->copy()->addMinutes(3) : null,
                    'cancel_reason' => $status === 'cancelled' ? 'customer_left' : null,
                    'created_at' => $created,
                    'updated_at' => $created,
                ]);

                OrderEvent::query()->create([
                    'order_id' => $order->id,
                    'type' => 'created',
                    'staff_id' => $omar->id,
                    'occurred_at' => $created,
                    'created_at' => $created,
                ]);

                if ($order->linked_at) {
                    OrderEvent::query()->create([
                        'order_id' => $order->id,
                        'type' => 'linked',
                        'occurred_at' => $order->linked_at,
                        'created_at' => $order->linked_at,
                        'meta' => ['detail' => 'not scanned'],
                    ]);
                }

                if ($order->first_called_at) {
                    OrderEvent::query()->create([
                        'order_id' => $order->id,
                        'type' => 'called',
                        'staff_id' => $omar->id,
                        'occurred_at' => $order->first_called_at,
                        'created_at' => $order->first_called_at,
                        'meta' => ['detail' => $order->linked_at ? 'on phone' : '(but out of the phone)'],
                    ]);
                }

                if ($calls > 1 && $order->last_called_at) {
                    OrderEvent::query()->create([
                        'order_id' => $order->id,
                        'type' => 'called_again',
                        'staff_id' => $omar->id,
                        'occurred_at' => $order->last_called_at,
                        'created_at' => $order->last_called_at,
                    ]);
                }

                if ($order->completed_at) {
                    OrderEvent::query()->create([
                        'order_id' => $order->id,
                        'type' => 'completed',
                        'staff_id' => $omar->id,
                        'occurred_at' => $order->completed_at,
                        'created_at' => $order->completed_at,
                    ]);
                }

                if ($order->cancelled_at) {
                    OrderEvent::query()->create([
                        'order_id' => $order->id,
                        'type' => 'cancelled',
                        'staff_id' => $omar->id,
                        'occurred_at' => $order->cancelled_at,
                        'created_at' => $order->cancelled_at,
                        'meta' => ['reason' => 'customer_left'],
                    ]);
                }
            }

            foreach ([$main, $downtown] as $branch) {
                DB::table('daily_branch_stats')->updateOrInsert(
                    ['branch_id' => $branch->id, 'date' => $today],
                    [
                        'venue_id' => $venue->id,
                        'orders_count' => 11,
                        'completed_count' => 7,
                        'cancelled_count' => 2,
                        'auto_completed_count' => 0,
                        'called_again_count' => 2,
                        'linked_count' => 8,
                        'ios_count' => 5,
                        'android_count' => 3,
                        'wallet_cards_added' => 2,
                        'wait_seconds_sum' => 2100,
                        'wait_samples' => 7,
                        'pickup_seconds_sum' => 900,
                        'pickup_samples' => 7,
                        'orders_by_hour' => json_encode($hourCounts),
                        'updated_at' => now(),
                    ]
                );
            }

            unset($basic, $admin);
        });
    }
}
