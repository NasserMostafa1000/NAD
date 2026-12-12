<?php

namespace App\Data\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Order extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'public_id',
        'venue_id',
        'branch_id',
        'business_date',
        'number',
        'status',
        'source',
        'call_count',
        'created_by_staff_id',
        'device_id',
        'linked_at',
        'first_called_at',
        'last_called_at',
        'completed_at',
        'completed_by_staff_id',
        'auto_completed',
        'cancelled_at',
        'cancel_reason',
        'cancelled_by_staff_id',
        'created_at',
        'updated_at',
    ];

    protected function casts(): array
    {
        return [
            'business_date' => 'date',
            'linked_at' => 'datetime',
            'first_called_at' => 'datetime',
            'last_called_at' => 'datetime',
            'completed_at' => 'datetime',
            'cancelled_at' => 'datetime',
            'auto_completed' => 'boolean',
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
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

    public function events(): HasMany
    {
        return $this->hasMany(OrderEvent::class);
    }

    public function customers(): BelongsToMany
    {
        return $this->belongsToMany(Customer::class, 'order_customer')
            ->withPivot(['platform', 'linked_at']);
    }

    public function tokens(): HasMany
    {
        return $this->hasMany(OrderToken::class);
    }

    public function device(): BelongsTo
    {
        return $this->belongsTo(Device::class);
    }

    public function createdByStaff(): BelongsTo
    {
        return $this->belongsTo(Staff::class, 'created_by_staff_id');
    }
}
