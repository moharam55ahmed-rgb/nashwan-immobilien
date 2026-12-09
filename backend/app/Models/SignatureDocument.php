<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SignatureDocument extends Model
{
    protected $fillable = [
        'user_id',
        'recipient_email',
        'recipient_name',
        'title',
        'notes',
        'original_pdf_path',
        'signed_pdf_path',
        'signature_name',
        'signature_data',
        'status',
        'sent_by',
        'sent_at',
        'signed_at',
    ];

    protected function casts(): array
    {
        return [
            'sent_at' => 'datetime',
            'signed_at' => 'datetime',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function sender()
    {
        return $this->belongsTo(User::class, 'sent_by');
    }
}
