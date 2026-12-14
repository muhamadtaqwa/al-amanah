<!DOCTYPE html>
<html lang="id">

<head>
    <meta charset="UTF-8">
    <title>Rekap Presensi Santri - {{ $namaBulan }}</title>
    <style>
        @page {
            size: a4 portrait;
            margin: 0.8cm 0.8cm 1.0cm 0.8cm;
        }

        @font-face {
            font-family: 'Poppins';
            font-style: normal;
            font-weight: normal;
            src: url('{{ str_replace('\\', '/', public_path('fonts/poppins/Poppins-Regular.ttf')) }}') format('truetype');
        }

        @font-face {
            font-family: 'Poppins';
            font-style: normal;
            font-weight: 500;
            src: url('{{ str_replace('\\', '/', public_path('fonts/poppins/Poppins-Medium.ttf')) }}') format('truetype');
        }

        @font-face {
            font-family: 'Poppins';
            font-style: normal;
            font-weight: 600;
            src: url('{{ str_replace('\\', '/', public_path('fonts/poppins/Poppins-SemiBold.ttf')) }}') format('truetype');
        }

        @font-face {
            font-family: 'Poppins';
            font-style: normal;
            font-weight: bold;
            src: url('{{ str_replace('\\', '/', public_path('fonts/poppins/Poppins-Bold.ttf')) }}') format('truetype');
        }

        * {
            box-sizing: border-box;
            font-family: 'Poppins', 'Helvetica Neue', Helvetica, Arial, sans-serif !important;
        }

        body {
            font-family: 'Poppins', 'Helvetica Neue', Helvetica, Arial, sans-serif !important;
            font-size: 11.5px;
            color: #111827;
            line-height: 1.4;
            margin: 0;
            padding: 0;
        }

        .top-bar {
            width: 100%;
            border-collapse: collapse;
        }

        .top-bar td {
            vertical-align: middle;
            padding: 0;
        }

        .top-title {
            font-size: 20px;
            font-weight: bold;
            color: #111827;
            margin: 0;
            line-height: 1.2;
        }

        .top-brand {
            text-align: right;
            white-space: nowrap;
        }

        .brand-name {
            font-size: 18px;
            font-weight: bold;
            color: #111827;
            letter-spacing: -0.2px;
        }

        .divider-line {
            border: 0;
            border-top: 1px solid #d1d5db;
            margin: 10px 0 10px 0;
        }

        .meta-section {
            width: 100%;
            border-collapse: collapse;
        }

        .meta-section td {
            vertical-align: middle;
            padding: 2px 0;
        }

        .meta-left {
            width: 55%;
            text-align: left;
        }

        .meta-right {
            width: 45%;
            text-align: right;
        }

        .report-heading {
            font-size: 13.5px;
            font-weight: bold;
            color: #111827;
            margin: 0;
        }

        .meta-text {
            font-size: 11.5px;
            color: #4b5563;
            margin: 0;
        }

        .meta-val {
            font-weight: 600;
            color: #111827;
        }

        .sub-bar {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 10px;
        }

        .sub-bar td {
            font-size: 11px;
            color: #4b5563;
            padding: 0;
        }

        .sub-bar-right {
            text-align: right;
        }

        .report-table {
            width: 100%;
            border-collapse: collapse;
            border: 1px solid #e5e7eb;
        }

        .report-table thead th {
            background-color: #f8fafc;
            color: #0f172a;
            font-size: 11.5px;
            font-weight: bold;
            text-align: left;
            padding: 8px 8px;
            border-bottom: 1.5px solid #cbd5e1;
            border-top: 1px solid #e5e7eb;
        }

        .report-table tbody td {
            padding: 7px 8px;
            font-size: 11.5px;
            color: #111827;
            border-bottom: 1px solid #e5e7eb;
            vertical-align: middle;
        }

        .col-no {
            width: 7%;
            text-align: center !important;
        }

        .col-nis {
            width: 14%;
            white-space: nowrap;
        }

        .col-nama {
            width: 43%;
        }

        .col-num {
            width: 12%;
            text-align: center !important;
            white-space: nowrap;
        }

        .text-hadir {
            color: #059669;
            font-weight: 600;
        }

        .text-izin {
            color: #d97706;
            font-weight: 600;
        }

        .text-tidak {
            color: #dc2626;
            font-weight: 600;
        }
    </style>
</head>

<body>

    <table class="top-bar">
        <tr>
            <td>
                <div class="top-title">Rekap Presensi Santri</div>
            </td>
            <td class="top-brand">
                <span class="brand-name">Al-Amanah</span>
            </td>
        </tr>
    </table>

    <hr class="divider-line">

    <table class="meta-section">
        <tr>
            <td class="meta-left">
                <div class="report-heading">Laporan Rekap Bulanan</div>
            </td>
            <td class="meta-right">
                <p class="meta-text">Total Santri Aktif: <span class="meta-val">{{ count($rekap) }}</span></p>
            </td>
        </tr>
        <tr>
            <td class="meta-left">
                <p class="meta-text">Periode: <span class="meta-val">{{ $namaBulan }}</span> ({{ $totalHari }} hari)</p>
            </td>
            <td class="meta-right">
                <p class="meta-text">Urutan: <span class="meta-val">Berdasarkan NIS</span></p>
            </td>
        </tr>
    </table>

    <hr class="divider-line">

    <table class="sub-bar">
        <tr>
            <td>Rekap Total Kehadiran Bulanan</td>
            <td class="sub-bar-right">Laporan Dibuat {{ $createdDate }} &bull; {{ $createdTime }}</td>
        </tr>
    </table>

    <table class="report-table">
        <thead>
            <tr>
                <th class="col-no">No</th>
                <th class="col-nis">NIS</th>
                <th class="col-nama">Nama Santri</th>
                <th class="col-num">Hadir</th>
                <th class="col-num">Izin</th>
                <th class="col-num">Tidak Hadir</th>
            </tr>
        </thead>
        <tbody>
            @forelse($rekap as $index => $r)
                <tr>
                    <td class="col-no">{{ $index + 1 }}</td>
                    <td class="col-nis">{{ $r['nis'] }}</td>
                    <td class="col-nama">{{ $r['nama'] }}</td>
                    <td class="col-num text-hadir">{{ $r['total_hadir'] }}</td>
                    <td class="col-num text-izin">{{ $r['total_izin'] }}</td>
                    <td class="col-num text-tidak">{{ $r['total_tidak'] }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="6" style="text-align: center; padding: 18px; color: #9ca3af; font-style: italic;">
                        Belum ada data santri aktif.
                    </td>
                </tr>
            @endforelse
        </tbody>
    </table>

</body>

</html>
