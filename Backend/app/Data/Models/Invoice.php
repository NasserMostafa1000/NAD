<?php

namespace App\Data\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Invoice extends Model
{
    protected $fillable = [
        'venue_id',
        'subscription_id',
        'number',
        'period_start',
        'period_end',
        'branches',
        'subtotal',
        'vat',
        'total',
        'currency',
        'status',
        'issued_at',
        'due_at',
        'paid_at',
        'payment_reference',
        'gateway_payment_id',
        'pdf_path',
    ];

    protected function casts(): array
    {
        return [
            'period_start' => 'date',
            'period_end' => 'date',
            'subtotal' => 'decimal:2',
            'vat' => 'decimal:2',
            'total' => 'decimal:2',
            'issued_at' => 'datetime',
            'due_at' => 'datetime',
            'paid_at' => 'datetime',
        ];
    }

    public function venue(): BelongsTo
    {
        return $this->belongsTo(Venue::class);
    }
}
