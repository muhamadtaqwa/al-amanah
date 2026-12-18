<?php

namespace App\Http\Controllers;

use App\Models\Liburan;
use App\Models\Santri;
use Illuminate\Http\Request;
use Inertia\Inertia;

class LiburanController extends Controller
{
    public function index(Request $request)
    {
        $user = auth()->user();

        if ($user->role === 'santri') {
            $nis = $user->santri?->nis;
            $liburans = $nis
                ? Liburan::where('nis', $nis)
                    ->orderByDesc('tanggal_pulang')
                    ->orderByDesc('id')
                    ->get()
                : collect();

            return Inertia::render('Liburan/Index', [
                'liburans' => $liburans,
                'santris' => [],
                'filters' => [
                    'search' => '',
                    'status' => '',
                ],
            ]);
        }

        if (!in_array($user->role, ['admin', 'ustadz'], true)) {
            abort(403, 'Akses ditolak.');
        }

        $search = trim((string) $request->query('search', ''));
        $status = trim((string) $request->query('status', ''));
        $today = now()->toDateString();

        $query = Liburan::with(['santri:nis,nama_lengkap,program_studi'])
            ->orderByRaw('CASE WHEN tanggal_kembali IS NULL OR tanggal_kembali > ? THEN 0 ELSE 1 END', [$today])
            ->orderByDesc('tanggal_pulang')
            ->orderByDesc('id');

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('nis', 'like', "%{$search}%")
                    ->orWhere('nama_liburan', 'like', "%{$search}%")
                    ->orWhere('penjemput', 'like', "%{$search}%")
                    ->orWhereHas('santri', function ($sq) use ($search) {
                        $sq->where('nama_lengkap', 'like', "%{$search}%");
                    });
            });
        }

        if ($status === 'belum') {
            $query->where(function ($q) use ($today) {
                $q->whereNull('tanggal_kembali')
                    ->orWhere('tanggal_kembali', '>', $today);
            });
        } elseif ($status === 'sudah') {
            $query->whereNotNull('tanggal_kembali')
                ->where('tanggal_kembali', '<=', $today);
        }

        $liburans = $query->get();
        $santris = $user->role === 'admin'
            ? Santri::where('status', 'aktif')
                ->orderBy('nama_lengkap')
                ->get(['nis', 'nama_lengkap', 'program_studi'])
            : [];

        return Inertia::render('Liburan/Index', [
            'liburans' => $liburans,
            'santris' => $santris,
            'filters' => [
                'search' => $search,
                'status' => $status,
            ],
        ]);
    }

    public function store(Request $request)
    {
        $user = auth()->user();
        if (!in_array($user->role, ['admin', 'santri'], true)) {
            abort(403, 'Akses ditolak.');
        }

        $rules = [
            'nama_liburan' => 'required|string|max:150',
            'tanggal_pulang' => 'required|date',
            'tanggal_kembali' => 'nullable|date|after_or_equal:tanggal_pulang',
            'penjemput' => 'nullable|string|max:100',
            'keterangan' => 'nullable|string|max:255',
        ];

        if ($user->role === 'admin') {
            $rules['nis'] = 'required|exists:santris,nis';
        }

        $validated = $request->validate($rules);

        $nis = $user->role === 'santri'
            ? $user->santri?->nis
            : $validated['nis'];

        if (!$nis) {
            abort(403, 'Data santri tidak ditemukan.');
        }

        Liburan::create([
            'nis' => $nis,
            'nama_liburan' => $validated['nama_liburan'],
            'tanggal_pulang' => $validated['tanggal_pulang'],
            'tanggal_kembali' => $validated['tanggal_kembali'] ?? null,
            'penjemput' => $validated['penjemput'] ?? null,
            'keterangan' => $validated['keterangan'] ?? null,
        ]);

        return back()->with('success', 'Data kepulangan liburan disimpan.');
    }

    public function update(Request $request, $id)
    {
        $user = auth()->user();
        $liburan = Liburan::findOrFail($id);

        if ($user->role === 'santri') {
            if ($user->santri?->nis !== $liburan->nis) {
                abort(403, 'Anda tidak memiliki akses ke data ini.');
            }
        } elseif ($user->role !== 'admin') {
            abort(403, 'Akses ditolak.');
        }

        $rules = [
            'nama_liburan' => 'required|string|max:150',
            'tanggal_pulang' => 'required|date',
            'tanggal_kembali' => 'nullable|date|after_or_equal:tanggal_pulang',
            'penjemput' => 'nullable|string|max:100',
            'keterangan' => 'nullable|string|max:255',
        ];

        if ($user->role === 'admin') {
            $rules['nis'] = 'required|exists:santris,nis';
        }

        $validated = $request->validate($rules);

        $liburan->update([
            'nis' => $user->role === 'admin' ? $validated['nis'] : $liburan->nis,
            'nama_liburan' => $validated['nama_liburan'],
            'tanggal_pulang' => $validated['tanggal_pulang'],
            'tanggal_kembali' => $validated['tanggal_kembali'] ?? null,
            'penjemput' => $validated['penjemput'] ?? null,
            'keterangan' => $validated['keterangan'] ?? null,
        ]);

        return back()->with('success', 'Data kepulangan liburan diperbarui.');
    }

    public function kembali($id)
    {
        $user = auth()->user();
        $liburan = Liburan::findOrFail($id);

        if ($user->role === 'santri') {
            if ($user->santri?->nis !== $liburan->nis) {
                abort(403, 'Anda tidak memiliki akses ke data ini.');
            }
        } elseif ($user->role !== 'admin') {
            abort(403, 'Akses ditolak.');
        }

        $today = now()->toDateString();
        $tanggalKembali = $today >= $liburan->tanggal_pulang
            ? $today
            : $liburan->tanggal_pulang;

        $liburan->update([
            'tanggal_kembali' => $tanggalKembali,
        ]);

        return back()->with('success', 'Tanggal kembali berhasil dicatat.');
    }

    public function batalKembali($id)
    {
        $user = auth()->user();
        $liburan = Liburan::findOrFail($id);

        if ($user->role === 'santri') {
            if ($user->santri?->nis !== $liburan->nis) {
                abort(403, 'Anda tidak memiliki akses ke data ini.');
            }
        } elseif ($user->role !== 'admin') {
            abort(403, 'Akses ditolak.');
        }

        $liburan->update([
            'tanggal_kembali' => null,
        ]);

        return back()->with('success', 'Status kembali dibatalkan.');
    }

    public function destroy($id)
    {
        $user = auth()->user();
        $liburan = Liburan::findOrFail($id);

        if ($user->role === 'santri') {
            if ($user->santri?->nis !== $liburan->nis) {
                abort(403, 'Anda tidak memiliki akses ke data ini.');
            }
        } elseif ($user->role !== 'admin') {
            abort(403, 'Akses ditolak.');
        }

        $liburan->delete();

        return back()->with('success', 'Data kepulangan liburan dihapus.');
    }
}
