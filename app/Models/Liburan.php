<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Liburan extends Model
{
    protected $table = 'liburans';

    protected $fillable = [
        'nis',
        'nama_liburan',
        'tanggal_pulang',
        'tanggal_kembali',
        'penjemput',
        'keterangan',
    ];

    public function santri()
    {
        return $this->belongsTo(Santri::class, 'nis', 'nis');
    }
}
