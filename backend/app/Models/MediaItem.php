<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Facades\Storage;

class MediaItem extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'filename',
        'disk',
        'path',
        'url',
        'mime_type',
        'size_bytes',
        'title',
        'alt_text',
        'caption',
        'folder',
        'is_public',
        'uploaded_by',
    ];

    protected function casts(): array
    {
        return [
            'size_bytes' => 'integer',
            'is_public' => 'boolean',
        ];
    }

    protected static function booted(): void
    {
        static::saving(function (MediaItem $item) {
            $disk = $item->disk ?: 'public';
            $item->disk = $disk;

            // Auto-detect filename
            if (empty($item->filename) && !empty($item->path)) {
                $item->filename = basename($item->path);
            }

            // Auto-generate title if empty
            if (empty($item->title) && !empty($item->filename)) {
                $item->title = ucwords(str_replace(['-', '_'], ' ', pathinfo($item->filename, PATHINFO_FILENAME)));
            }

            // Auto-generate public URL if empty
            if (empty($item->url) && !empty($item->path)) {
                if (str_starts_with($item->path, 'http://') || str_starts_with($item->path, 'https://') || str_starts_with($item->path, '/')) {
                    $item->url = $item->path;
                } else {
                    $item->url = '/storage/' . ltrim($item->path, '/');
                }
            }

            // Inspect stored file for size and mime_type
            if (!empty($item->path)) {
                $storage = Storage::disk($disk);
                if ($storage->exists($item->path)) {
                    if (empty($item->size_bytes) || $item->size_bytes === 0) {
                        try {
                            $item->size_bytes = $storage->size($item->path) ?: 0;
                        } catch (\Throwable $e) {}
                    }
                    if (empty($item->mime_type) || $item->mime_type === 'image/jpeg') {
                        try {
                            $detectedMime = $storage->mimeType($item->path);
                            if ($detectedMime) {
                                $item->mime_type = $detectedMime;
                            }
                        } catch (\Throwable $e) {}
                    }
                }
            }

            // Fallback default values based on extension if still missing
            if (empty($item->mime_type)) {
                $ext = strtolower(pathinfo($item->filename ?? '', PATHINFO_EXTENSION));
                $mimes = [
                    'jpg' => 'image/jpeg',
                    'jpeg' => 'image/jpeg',
                    'png' => 'image/png',
                    'gif' => 'image/gif',
                    'webp' => 'image/webp',
                    'svg' => 'image/svg+xml',
                    'pdf' => 'application/pdf',
                    'mp4' => 'video/mp4',
                    'webm' => 'video/webm',
                ];
                $item->mime_type = $mimes[$ext] ?? 'application/octet-stream';
            }

            if (empty($item->size_bytes)) {
                $item->size_bytes = 0;
            }

            if (empty($item->uploaded_by) && auth()->check()) {
                $item->uploaded_by = auth()->id();
            }
        });
    }

    public function getIsImageAttribute(): bool
    {
        return str_starts_with($this->mime_type ?? '', 'image/');
    }

    public function getIsVideoAttribute(): bool
    {
        return str_starts_with($this->mime_type ?? '', 'video/');
    }

    public function getIsDocumentAttribute(): bool
    {
        return str_starts_with($this->mime_type ?? '', 'application/') || in_array(strtolower(pathinfo($this->filename ?? '', PATHINFO_EXTENSION)), ['pdf', 'doc', 'docx', 'xls', 'xlsx']);
    }

    public function getHumanReadableSizeAttribute(): string
    {
        $bytes = (int) $this->size_bytes;
        if ($bytes <= 0) return '0 B';
        $units = ['B', 'KB', 'MB', 'GB', 'TB'];
        $i = (int) floor(log($bytes, 1024));
        return round($bytes / pow(1024, $i), 1) . ' ' . ($units[$i] ?? 'B');
    }

    public function getDimensionsAttribute(): ?string
    {
        if (!$this->is_image) return null;
        try {
            $fullPath = Storage::disk($this->disk ?: 'public')->path($this->path);
            if (file_exists($fullPath)) {
                $info = @getimagesize($fullPath);
                if ($info && isset($info[0], $info[1])) {
                    return "{$info[0]} × {$info[1]} px";
                }
            }
        } catch (\Throwable $e) {}
        return null;
    }

    public function uploader()
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}
