<?php

namespace App\Data\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Plan extends Model
{
    public function subscriptions(): HasMany
    {
        return $this->hasMany(Subscription::class);
    }

    protected $fillable = [
        'code',
        'name_en',
        'name_ar',
        'price_per_branch_year',
        'currency',
        'custom_branding',
        'branded_wallet',
        'custom_welcome',
        'can_hide_powered_by',
        'history_months',
        'trial_days',
        'is_active',
        'sort',
    ];

    protected function casts(): array
    {
        return [
            'price_per_branch_year' => 'decimal:2',
            'custom_branding' => 'boolean',
            'branded_wallet' => 'boolean',
            'custom_welcome' => 'boolean',
            'can_hide_powered_by' => 'boolean',
            'is_active' => 'boolean',
        ];
    }
}
