<?php

namespace App\Data\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class Device extends Authenticatable
{
    use HasApiTokens;

    protected $table = 'devices';

    protected $fillable = [
        'public_id',
        'venue_id',
        'branch_id',
        'name',
        'code',
        'platform',
        'model',
        'app_version',
        'fcm_token',
        'status',
        'last_seen_at',
        'paired_at',
        'paired_by_user_id',
        'unpaired_at',
    ];

    protected $hidden = ['fcm_token'];

    protected function casts(): array
    {
        return [
            'last_seen_at' => 'datetime',
            'paired_at' => 'datetime',
            'unpaired_at' => 'datetime',
        ];
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    public function venue(): BelongsTo
    {
        return $this->belongsTo(Venue::class);
    }

    public function shifts(): HasMany
    {
        return $this->hasMany(Shift::class);
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }
}
