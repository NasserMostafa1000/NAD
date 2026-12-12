<?php

namespace App\Data\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DailyBranchStat extends Model
{
    public $timestamps = false;

    protected $table = 'daily_branch_stats';

    public $incrementing = false;

    protected $primaryKey = null;

    protected $fillable = [
        'branch_id',
        'date',
        'venue_id',
        'orders_count',
        'completed_count',
        'cancelled_count',
        'auto_completed_count',
        'called_again_count',
        'linked_count',
        'ios_count',
        'android_count',
        'wallet_cards_added',
        'wait_seconds_sum',
        'wait_samples',
        'pickup_seconds_sum',
        'pickup_samples',
        'orders_by_hour',
        'updated_at',
    ];

    protected function casts(): array
    {
        return [
            'date' => 'date',
            'orders_by_hour' => 'array',
            'updated_at' => 'datetime',
        ];
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }
}
