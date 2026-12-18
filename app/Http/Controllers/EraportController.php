<?php

namespace App\Http\Controllers;

use App\Models\Eraport;
use App\Models\EraportSetting;
use App\Models\Santri;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;

class EraportController extends Controller
{
    private function getJadwalState(): array
    {
        $setting = EraportSetting::first();
        $mulai = $setting?->buka_mulai;
        $selesai = $setting?->buka_selesai;
        $now = now();

        $isOpen = false;
        $status = 'closed'; // closed | upcoming | open | expired

        if ($mulai && $selesai) {
            if ($now->lt($mulai)) {
                $status = 'upcoming';
            } elseif ($now->gt($selesai)) {
                $status = 'expired';
            } else {
                $status = 'open';
                $isOpen = true;
            }
        }

        return [
            'buka_mulai' => $mulai?->format('Y-m-d\TH:i'),
            'buka_selesai' => $selesai?->format('Y-m-d\TH:i'),
            'buka_mulai_label' => $mulai?->locale('id')->translatedFormat('d M Y, H:i'),
            'buka_selesai_label' => $selesai?->locale('id')->translatedFormat('d M Y, H:i'),
            'is_open' => $isOpen,
            'status' => $status,
        ];
    }

    public function index(Request $request)
    {
        $user = auth()->user();
        $jadwal = $this->getJadwalState();

        if ($user->role === 'santri') {
            $nis = $user->santri?->nis;
            $eraports = ($nis && $jadwal['is_open'])
                ? Eraport::where('nis', $nis)->latest()->get()
                : collect();

            return Inertia::render('Eraport/Index', [
                'eraports' => $eraports,
                'santris' => [],
                'jadwal' => $jadwal,
                'filters' => [
                    'search' => '',
                    'semester' => '',
                ],
            ]);
        }

        if (!in_array($user->role, ['admin', 'ustadz'], true)) {
            abort(403, 'Akses ditolak.');
        }

        $search = trim((string) $request->query('search', ''));
        $semester = trim((string) $request->query('semester', ''));

        $query = Eraport::with(['santri:nis,nama_lengkap,program_studi,jenis_kelamin'])
            ->latest();

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('nis', 'like', "%{$search}%")
                    ->orWhere('judul', 'like', "%{$search}%")
                    ->orWhere('tahun_ajaran', 'like', "%{$search}%")
                    ->orWhereHas('santri', function ($sq) use ($search) {
                        $sq->where('nama_lengkap', 'like', "%{$search}%");
                    });
            });
        }

        if ($semester !== '') {
            $query->where('semester', $semester);
        }

        $eraports = $query->get();
        $santris = $user->role === 'admin'
            ? Santri::where('status', 'aktif')
                ->orderBy('nama_lengkap')
                ->get(['nis', 'nama_lengkap', 'program_studi'])
            : [];

        return Inertia::render('Eraport/Index', [
            'eraports' => $eraports,
            'santris' => $santris,
            'jadwal' => $jadwal,
            'filters' => [
                'search' => $search,
                'semester' => $semester,
            ],
        ]);
    }

    public function updateJadwal(Request $request)
    {
        if (auth()->user()->role !== 'admin') {
            abort(403, 'Hanya admin yang dapat mengatur jadwal E-Rapor.');
        }

        $validated = $request->validate([
            'buka_mulai' => 'required|date',
            'buka_selesai' => 'required|date|after:buka_mulai',
        ]);

        $setting = EraportSetting::first();
        if ($setting) {
            $setting->update($validated);
        } else {
            EraportSetting::create($validated);
        }

        return back()->with('success', 'Jadwal unduh E-Rapor berhasil disimpan.');
    }

    public function tutupJadwal()
    {
        if (auth()->user()->role !== 'admin') {
            abort(403, 'Hanya admin yang dapat menutup akses E-Rapor.');
        }

        $setting = EraportSetting::first();
        if ($setting) {
            $setting->update([
                'buka_mulai' => null,
                'buka_selesai' => null,
            ]);
        }

        return back()->with('success', 'Akses E-Rapor untuk santri ditutup.');
    }

    public function store(Request $request)
    {
        if (auth()->user()->role !== 'admin') {
            abort(403, 'Hanya admin yang dapat mengunggah E-Rapor.');
        }

        $validated = $request->validate([
            'nis' => 'required|exists:santris,nis',
            'judul' => 'required|string|max:150',
            'semester' => 'required|in:Gasal,Genap',
            'tahun_ajaran' => 'required|string|max:30',
            'file' => 'required|file|mimes:pdf|max:10240',
        ]);

        $file = $request->file('file');
        $path = $file->store('eraport', 'public');

        Eraport::create([
            'nis' => $validated['nis'],
            'judul' => $validated['judul'],
            'semester' => $validated['semester'],
            'tahun_ajaran' => $validated['tahun_ajaran'],
            'file_path' => $path,
            'file_name' => $file->getClientOriginalName(),
            'file_size' => $file->getSize(),
            'uploaded_by' => auth()->id(),
        ]);

        return back()->with('success', 'E-Rapor berhasil diunggah.');
    }

    public function download($id)
    {
        $user = auth()->user();
        $eraport = Eraport::with('santri:nis,nama_lengkap')->findOrFail($id);

        if ($user->role === 'santri') {
            if ($user->santri?->nis !== $eraport->nis) {
                abort(403, 'Anda tidak memiliki akses ke rapor ini.');
            }
            $jadwal = $this->getJadwalState();
            if (!$jadwal['is_open']) {
                abort(403, 'Masa unduh E-Rapor sedang ditutup.');
            }
        } elseif (!in_array($user->role, ['admin', 'ustadz'], true)) {
            abort(403, 'Akses ditolak.');
        }

        $disk = Storage::disk('public');
        if (!$disk->exists($eraport->file_path)) {
            abort(404, 'File PDF E-Rapor tidak ditemukan.');
        }

        $namaSantri = Str::slug($eraport->santri?->nama_lengkap ?: $eraport->nis, '_');
        $semester = Str::slug($eraport->semester, '_');
        $tahun = Str::slug($eraport->tahun_ajaran, '_');
        $downloadName = "E-Rapor_{$namaSantri}_{$semester}_{$tahun}.pdf";

        return response()->download($disk->path($eraport->file_path), $downloadName, [
            'Content-Type' => 'application/pdf',
        ]);
    }

    public function destroy($id)
    {
        if (auth()->user()->role !== 'admin') {
            abort(403, 'Hanya admin yang dapat menghapus E-Rapor.');
        }

        $eraport = Eraport::findOrFail($id);
        $disk = Storage::disk('public');
        if ($eraport->file_path && $disk->exists($eraport->file_path)) {
            $disk->delete($eraport->file_path);
        }

        $eraport->delete();

        return back()->with('success', 'E-Rapor berhasil dihapus.');
    }
}
