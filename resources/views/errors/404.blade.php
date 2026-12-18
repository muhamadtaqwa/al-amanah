@extends('errors.layout')

@section('code', '404')
@section('title', 'Halaman Tidak Ditemukan')
@section('message', 'Halaman yang Anda tuju tidak tersedia atau sudah dipindahkan.')

@section('actions')
    <a href="/" class="btn-primary">Kembali ke Beranda</a>
@endsection
