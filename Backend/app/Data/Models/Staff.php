<?php

namespace App\Data\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Staff extends Model
{
    use SoftDeletes;

    protected $table = 'staff';

    protected $fillable = [
        'venue_id',
        'name',
        'role',
        'pin_hash',
        'all_branches',
        'is_active',
        'failed_pin_attempts',
        'locked_until',
        'last_active_at',
    ];

    protected $hidden = ['pin_hash'];

    protected function casts(): array
    {
        return [
            'all_branches' => 'boolean',
            'is_active' => 'boolean',
            'locked_until' => 'datetime',
            'last_active_at' => 'datetime',
        ];
    }

    public function venue(): BelongsTo
    {
        return $this->belongsTo(Venue::class);
    }

    public function branches(): BelongsToMany
    {
        return $this->belongsToMany(Branch::class, 'branch_staff');
    }

    /** Staff has no public_id column; the API id is the numeric id as a string. */
    public function apiId(): string
    {
        return (string) $this->id;
    }

    /** Accepts "12" or the padded form "STF00000000000000000000012". */
    public static function idFromApi(string $apiId): ?int
    {
        if (preg_match('/^STF(\d{23})$/', $apiId, $m)) {
            return (int) $m[1];
        }

        return ctype_digit($apiId) ? (int) $apiId : null;
    }
}
