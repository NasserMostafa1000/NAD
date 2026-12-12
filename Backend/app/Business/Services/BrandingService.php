<?php

namespace App\Business\Services;

use App\Data\Models\Venue;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class BrandingService
{
    public function get(Venue $venue): array
    {
        return [
            'cafe_name' => $venue->name_en,
            'arabic_name' => $venue->name_ar,
            'brand_color' => $venue->brand_color ?: '#6B3A22',
            'show_powered_by' => (bool) $venue->show_powered_by,
            'logo_url' => $venue->logo_path ? url('storage/'.$venue->logo_path).'?v='.($venue->updated_at?->timestamp ?? 0) : null,
        ];
    }

    public function update(Venue $venue, array $data): array
    {
        $venue->fill([
            'name_en' => $data['cafe_name'] ?? $venue->name_en,
            'name_ar' => $data['arabic_name'] ?? $venue->name_ar,
            'brand_color' => $data['brand_color'] ?? $venue->brand_color,
            'show_powered_by' => array_key_exists('show_powered_by', $data)
                ? (bool) $data['show_powered_by']
                : $venue->show_powered_by,
        ])->save();

        return $this->get($venue->fresh());
    }

    /** Stores the logo on the public disk as logos/{venueId}.{ext} and updates venue.logo_path. */
    public function uploadLogo(Venue $venue, UploadedFile $file): array
    {
        $ext = strtolower($file->extension() ?: $file->getClientOriginalExtension() ?: 'png');
        $disk = Storage::disk('public');

        // Remove any previous logo (the extension may differ).
        foreach ($disk->files('logos') as $existing) {
            if (pathinfo($existing, PATHINFO_FILENAME) === (string) $venue->id) {
                $disk->delete($existing);
            }
        }

        $path = $file->storeAs('logos', $venue->id.'.'.$ext, 'public');
        $venue->forceFill(['logo_path' => $path])->save();

        return $this->get($venue->fresh());
    }
}
