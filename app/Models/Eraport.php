<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Eraport extends Model
{
    protected $table = 'eraports';

    protected $fillable = [
        'nis',
        'judul',
        'semester',
        'tahun_ajaran',
        'file_path',
        'file_name',
        'file_size',
        'uploaded_by',
    ];

    public function santri()
    {
        return $this->belongsTo(Santri::class, 'nis', 'nis');
    }
}
