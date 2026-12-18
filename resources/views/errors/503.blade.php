@extends('errors.layout')

@section('code', '503')
@section('title', 'Sedang Dalam Pemeliharaan')
@section('message', 'Aplikasi Al-Amanah Mobile sedang menjalani pembaruan sistem. Silakan kembali beberapa saat lagi.')

@section('actions')
    <button type="button" onclick="location.reload()" class="btn-primary">Coba Lagi</button>
@endsection
