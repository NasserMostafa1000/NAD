<?php

namespace App\Data\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VenueSetting extends Model
{
    protected $table = 'venue_settings';

    protected $primaryKey = 'venue_id';

    public $incrementing = false;

    protected $fillable = [
        'venue_id',
        'qr_ttl_minutes',
        'number_reset_daily',
        'number_reset_time',
        'call_again_reminder_seconds',
        'auto_complete_minutes',
        'ready_sound',
        'customer_locale_mode',
        'offer_wallet',
        'welcome_message_en',
        'welcome_message_ar',
        'wallet_show_visits',
        'wallet_show_last_visit',
        'wallet_show_member_since',
        'notify_tablet_offline',
        'notify_daily_summary',
        'notify_wait_above_minutes',
    ];

    protected function casts(): array
    {
        return [
            'number_reset_daily' => 'boolean',
            'offer_wallet' => 'boolean',
            'wallet_show_visits' => 'boolean',
            'wallet_show_last_visit' => 'boolean',
            'wallet_show_member_since' => 'boolean',
            'notify_tablet_offline' => 'boolean',
            'notify_daily_summary' => 'boolean',
        ];
    }

    public function venue(): BelongsTo
    {
        return $this->belongsTo(Venue::class);
    }
}
