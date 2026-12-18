@extends('errors.layout')

@section('code', '419')
@section('title', 'Sesi Halaman Berakhir')
@section('message', 'Sesi formulir Anda sudah kedaluwarsa karena terlalu lama tidak aktif. Silakan muat ulang halaman lalu coba kembali.')

@section('actions')
    <button type="button" onclick="location.reload()" class="btn-primary">Muat Ulang</button>
    <a href="/" class="btn-secondary">Beranda</a>
@endsection
