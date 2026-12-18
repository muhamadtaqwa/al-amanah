@extends('errors.layout')

@section('code', '403')
@section('title', 'Akses Ditolak')
@section('message', ($exception && $exception->getMessage()) ? $exception->getMessage() : 'Maaf, Anda tidak memiliki izin untuk mengakses halaman atau berkas ini.')

@section('actions')
    <a href="/" class="btn-primary">Kembali ke Beranda</a>
    <button type="button" onclick="history.back()" class="btn-secondary">Kembali</button>
@endsection
