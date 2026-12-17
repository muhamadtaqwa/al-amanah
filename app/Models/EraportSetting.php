<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EraportSetting extends Model
{
    protected $table = 'eraport_settings';

    protected $fillable = [
        'buka_mulai',
        'buka_selesai',
    ];

    protected $casts = [
        'buka_mulai' => 'datetime',
        'buka_selesai' => 'datetime',
    ];
}
