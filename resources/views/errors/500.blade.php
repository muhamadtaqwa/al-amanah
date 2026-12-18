@extends('errors.layout')

@section('code', '500')
@section('title', 'Terjadi Gangguan Server')
@section('message', 'Maaf, sistem sedang mengalami kendala teknis. Silakan coba muat ulang beberapa saat lagi atau hubungi admin pondok.')

@section('actions')
    <button type="button" onclick="location.reload()" class="btn-primary">Muat Ulang</button>
    <a href="/" class="btn-secondary">Beranda</a>
@endsection
