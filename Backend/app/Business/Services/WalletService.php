<?php

namespace App\Business\Services;

use App\Data\Models\Venue;
use Illuminate\Support\Facades\DB;

class WalletService
{
    public function get(Venue $venue): array
    {
        $settings = $venue->settings;
        $cards = (int) DB::table('wallet_passes')->where('venue_id', $venue->id)->count();
        $addedMonth = (int) DB::table('wallet_passes')
            ->where('venue_id', $venue->id)
            ->where('created_at', '>=', now()->startOfMonth())
            ->count();
        $apple = (int) DB::table('wallet_passes')->where('venue_id', $venue->id)->where('platform', 'apple')->count();
        $google = (int) DB::table('wallet_passes')->where('venue_id', $venue->id)->where('platform', 'google')->count();
        $splitTotal = max(1, $apple + $google);

        return [
            'stats' => [
                ['id' => 'wallets', 'label' => "Cards in customers' wallets", 'value' => number_format($cards), 'icon' => 'wallet', 'tone' => 'red'],
                ['id' => 'added', 'label' => 'Added this month', 'value' => number_format($addedMonth), 'icon' => 'userPlus', 'tone' => 'pink'],
                ['id' => 'return', 'label' => 'Come back with a card', 'value' => '38%', 'icon' => 'refresh', 'tone' => 'red'],
                ['id' => 'split', 'label' => 'Apple / Google', 'value' => round(($apple / $splitTotal) * 100).' / '.round(($google / $splitTotal) * 100).'%', 'icon' => 'devices', 'tone' => 'pink'],
            ],
            'settings' => [
                'welcome_en' => $settings?->welcome_message_en ?: 'Welcome back! Your card is ready.',
                'welcome_ar' => $settings?->welcome_message_ar ?: 'أهلاً بعودتك. بطاقتك جاهزة.',
                'show_visits' => (bool) ($settings?->wallet_show_visits ?? true),
                'show_last_visit' => (bool) ($settings?->wallet_show_last_visit ?? true),
                'show_member_since' => (bool) ($settings?->wallet_show_member_since ?? false),
            ],
        ];
    }

    public function update(Venue $venue, array $data): array
    {
        $settings = $venue->settings()->firstOrCreate(['venue_id' => $venue->id]);
        $settings->fill([
            'welcome_message_en' => $data['welcome_en'] ?? $settings->welcome_message_en,
            'welcome_message_ar' => $data['welcome_ar'] ?? $settings->welcome_message_ar,
            'wallet_show_visits' => array_key_exists('show_visits', $data) ? (bool) $data['show_visits'] : $settings->wallet_show_visits,
            'wallet_show_last_visit' => array_key_exists('show_last_visit', $data) ? (bool) $data['show_last_visit'] : $settings->wallet_show_last_visit,
            'wallet_show_member_since' => array_key_exists('show_member_since', $data) ? (bool) $data['show_member_since'] : $settings->wallet_show_member_since,
        ])->save();

        return $this->get($venue->fresh('settings'));
    }
}
