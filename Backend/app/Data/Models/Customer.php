<?php

namespace App\Data\Models;

use Illuminate\Database\Eloquent\Model;

class Customer extends Model
{
    protected $fillable = [
        'public_id',
        'key_hash',
        'platform',
        'locale',
        'first_seen_at',
        'last_seen_at',
    ];

    protected $hidden = ['key_hash'];

    protected function casts(): array
    {
        return [
            'first_seen_at' => 'datetime',
            'last_seen_at' => 'datetime',
        ];
    }
}
