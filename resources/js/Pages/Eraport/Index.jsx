import { useState } from "react";
import { usePage, useForm, router } from "@inertiajs/react";
import toast from "react-hot-toast";
import {
    FileText,
    Upload,
    Download,
    Trash2,
    Search,
    CalendarClock,
    Lock,
    X,
} from "lucide-react";
import AppLayout from "@/Layouts/AppLayout";

function formatFileSize(bytes) {
    if (!bytes) return "-";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(dateStr) {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

export default function Index() {
    const { auth, eraports, santris, jadwal, filters } = usePage().props;
    const isAdmin = auth.user.role === "admin";
    const isStaff = isAdmin || auth.user.role === "ustadz";

    const [showModal, setShowModal] = useState(false);
    const [showJadwalModal, setShowJadwalModal] = useState(false);
    const [search, setSearch] = useState(filters?.search || "");
    const [semesterFilter, setSemesterFilter] = useState(filters?.semester || "");
    const [santriQuery, setSantriQuery] = useState("");
    const [judulManual, setJudulManual] = useState(false);

    const currentYear = new Date().getFullYear();
    const tahunAjaranOptions = Array.from({ length: 6 }, (_, i) => {
        const start = currentYear + i;
        return `${start}/${start + 1}`;
    });

    const buildJudul = (semester, tahunAjaran) => {
        const s = (semester || "").trim();
        const t = (tahunAjaran || "").trim();
        if (!s && !t) return "";
        return `Rapor Semester ${s}${t ? ` ${t}` : ""}`.trim();
    };

    const { data, setData, post, processing, reset, errors } = useForm({
        nis: "",
        judul: `Rapor Semester Gasal ${tahunAjaranOptions[0]}`,
        semester: "Gasal",
        tahun_ajaran: tahunAjaranOptions[0],
        file: null,
    });

    const jadwalForm = useForm({
        buka_mulai: jadwal?.buka_mulai || "",
        buka_selesai: jadwal?.buka_selesai || "",
    });

    const filteredSantris = (santris || []).filter((s) => {
        if (!santriQuery.trim()) return true;
        const q = santriQuery.toLowerCase();
        return (
            s.nama_lengkap.toLowerCase().includes(q) ||
            s.nis.toLowerCase().includes(q)
        );
    });

    const handleFilter = (nextSearch, nextSemester) => {
        router.get(
            "/eraport",
            {
                search: nextSearch || undefined,
                semester: nextSemester || undefined,
            },
            { preserveState: true, replace: true }
        );
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post("/eraport", {
            forceFormData: true,
            onSuccess: () => {
                toast.success("E-Rapor berhasil diunggah!");
                reset();
                setJudulManual(false);
                setSantriQuery("");
                setShowModal(false);
            },
            onError: () => {
                toast.error(
                    "Gagal mengunggah E-Rapor. Pastikan file berformat PDF (maks 10MB)."
                );
            },
        });
    };

    const handleJadwalSubmit = (e) => {
        e.preventDefault();
        jadwalForm.post("/eraport/jadwal", {
            onSuccess: () => {
                toast.success("Jadwal unduh E-Rapor disimpan!");
                setShowJadwalModal(false);
            },
            onError: () => {
                toast.error(
                    "Jadwal tidak valid. Pastikan waktu selesai setelah waktu mulai."
                );
            },
        });
    };

    const handleTutupAkses = () => {
        router.post(
            "/eraport/tutup",
            {},
            {
                onSuccess: () => {
                    toast.success("Akses E-Rapor santri ditutup.");
                    jadwalForm.setData({ buka_mulai: "", buka_selesai: "" });
                    setShowJadwalModal(false);
                },
                onError: () => toast.error("Gagal menutup akses E-Rapor."),
            }
        );
    };

    const handleDelete = (id) => {
        if (!confirm("Hapus file E-Rapor ini?")) return;
        router.delete(`/eraport/${id}`, {
            onSuccess: () => toast.success("E-Rapor berhasil dihapus!"),
            onError: () => toast.error("Gagal menghapus E-Rapor."),
        });
    };

    const openJadwalModal = () => {
        jadwalForm.setData({
            buka_mulai: jadwal?.buka_mulai || "",
            buka_selesai: jadwal?.buka_selesai || "",
        });
        setShowJadwalModal(true);
    };

    const jadwalBadge =
        jadwal?.status === "open"
            ? { label: "Terbuka", cls: "bg-emerald-50 text-emerald-600" }
            : jadwal?.status === "upcoming"
            ? { label: "Terjadwal", cls: "bg-sky-50 text-[#3D7ABA]" }
            : jadwal?.status === "expired"
            ? { label: "Berakhir", cls: "bg-amber-50 text-amber-600" }
            : { label: "Tertutup", cls: "bg-slate-100 text-slate-600" };

    return (
        <AppLayout>
            <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-bold text-slate-800 whitespace-nowrap">
                        {isStaff ? "E-Rapor Santri" : "E-Rapor Saya"}
                    </h2>
                    {isAdmin && (
                        <button
                            type="button"
                            onClick={() => setShowModal(true)}
                            className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white px-3.5 py-1.5 rounded-xl text-xs font-semibold shadow-sm hover:opacity-95 transition shrink-0"
                        >
                            <Upload className="w-3.5 h-3.5" />
                            Upload PDF
                        </button>
                    )}
                </div>

                {isAdmin && (
                    <div className="bg-white rounded-2xl border border-sky-100 shadow-sm px-3.5 py-2.5 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                            <span
                                className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${jadwalBadge.cls}`}
                            >
                                {jadwalBadge.label}
                            </span>
                            <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                    type="button"
                                    onClick={openJadwalModal}
                                    className="inline-flex items-center gap-1 bg-sky-50 text-[#3D7ABA] hover:bg-sky-100 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold transition"
                                >
                                    <CalendarClock className="w-3.5 h-3.5" />
                                    Jadwal
                                </button>
                                {jadwal?.buka_mulai && (
                                    <button
                                        type="button"
                                        onClick={handleTutupAkses}
                                        className="text-[11px] font-semibold text-red-500 bg-red-50 hover:bg-red-100 px-2.5 py-1.5 rounded-xl transition"
                                    >
                                        Tutup
                                    </button>
                                )}
                            </div>
                        </div>
                        <p className="text-[11px] text-slate-400 truncate">
                            {jadwal?.buka_mulai_label && jadwal?.buka_selesai_label
                                ? `${jadwal.buka_mulai_label} – ${jadwal.buka_selesai_label}`
                                : "Belum dijadwalkan"}
                        </p>
                    </div>
                )}

                {!isStaff && jadwal?.is_open && (
                    <div className="bg-emerald-50 border border-emerald-100 rounded-2xl px-3.5 py-2 text-xs text-emerald-700 flex items-center gap-2">
                        <CalendarClock className="w-4 h-4 shrink-0" />
                        <span>
                            Masa unduh dibuka sampai{" "}
                            <strong>{jadwal.buka_selesai_label}</strong>.
                        </span>
                    </div>
                )}

                {isStaff && (
                    <div className="bg-white rounded-2xl border border-sky-100 shadow-sm p-2 flex items-center gap-2">
                        <div className="relative flex-1 min-w-0">
                            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    handleFilter(e.target.value, semesterFilter);
                                }}
                                placeholder="Cari nama, NIS, judul..."
                                className="w-full pl-8 pr-2.5 py-1.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-[#3D7ABA]"
                            />
                        </div>
                        <select
                            value={semesterFilter}
                            onChange={(e) => {
                                setSemesterFilter(e.target.value);
                                handleFilter(search, e.target.value);
                            }}
                            className="px-2.5 py-1.5 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none focus:border-[#3D7ABA] shrink-0"
                        >
                            <option value="">Semester</option>
                            <option value="Gasal">Gasal</option>
                            <option value="Genap">Genap</option>
                        </select>
                    </div>
                )}

                {!isStaff && !jadwal?.is_open ? (
                    <div className="bg-white rounded-3xl border border-sky-100 shadow-sm p-8 text-center space-y-2.5">
                        <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
                            <Lock className="w-6 h-6" />
                        </div>
                        <p className="text-sm font-bold text-slate-800">
                            {jadwal?.status === "upcoming"
                                ? "Akses E-Rapor Belum Dibuka"
                                : jadwal?.status === "expired"
                                ? "Masa Unduh E-Rapor Telah Berakhir"
                                : "Akses E-Rapor Sedang Ditutup"}
                        </p>
                        <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                            {jadwal?.status === "upcoming"
                                ? `E-Rapor dapat diunduh mulai ${jadwal.buka_mulai_label} sampai ${jadwal.buka_selesai_label}.`
                                : jadwal?.status === "expired"
                                ? `Masa unduh telah berakhir pada ${jadwal.buka_selesai_label}. Hubungi admin jika masih membutuhkan rapor.`
                                : "Admin belum membuka jadwal unduh E-Rapor saat ini."}
                        </p>
                    </div>
                ) : eraports.length === 0 ? (
                    <div className="bg-white rounded-3xl border border-sky-100 shadow-sm p-8 text-center space-y-2">
                        <div className="w-12 h-12 rounded-2xl bg-sky-50 text-[#3D7ABA] flex items-center justify-center mx-auto">
                            <FileText className="w-6 h-6" />
                        </div>
                        <p className="text-sm font-semibold text-slate-700">
                            Belum ada E-Rapor
                        </p>
                        <p className="text-xs text-slate-400">
                            {isAdmin
                                ? "Klik tombol Upload PDF untuk mengunggah rapor santri."
                                : isStaff
                                ? "Belum ada rapor PDF yang diunggah oleh admin."
                                : "Rapor PDF Anda belum diunggah oleh admin."}
                        </p>
                    </div>
                ) : (
                    <div className="space-y-2.5">
                        {eraports.map((item) => (
                            <div
                                key={item.id}
                                className="bg-white rounded-2xl border border-sky-100 shadow-sm p-3 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                            >
                                <div className="flex items-start gap-2.5 min-w-0">
                                    <div className="w-9 h-9 rounded-xl bg-sky-50 text-[#3D7ABA] flex items-center justify-center shrink-0 mt-0.5">
                                        <FileText className="w-4 h-4" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-50 text-[#3D7ABA]">
                                                {item.semester} • {item.tahun_ajaran}
                                            </span>
                                            {isStaff && (
                                                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                                                    {item.nis}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-[13px] font-bold text-slate-800 mt-1 truncate">
                                            {item.judul}
                                        </p>
                                        {isStaff && item.santri && (
                                            <p className="text-xs text-slate-600 font-medium mt-0.5 truncate">
                                                {item.santri.nama_lengkap}
                                                {item.santri.program_studi
                                                    ? ` (${item.santri.program_studi})`
                                                    : ""}
                                            </p>
                                        )}
                                        <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                                            {formatFileSize(item.file_size)} •{" "}
                                            {formatDate(item.created_at)}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 w-full sm:w-auto pt-2 border-t border-slate-100 sm:pt-0 sm:border-t-0 shrink-0">
                                    <a
                                        href={`/eraport/${item.id}/download`}
                                        className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white text-xs font-semibold shadow-sm hover:opacity-95 transition"
                                    >
                                        <Download className="w-3.5 h-3.5" />
                                        Unduh PDF
                                    </a>
                                    {isAdmin && (
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(item.id)}
                                            className="p-1.5 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 transition"
                                            title="Hapus E-Rapor"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {showModal && isAdmin && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <div
                            className="absolute inset-0 bg-black/50"
                            onClick={() => setShowModal(false)}
                        />
                        <div className="relative bg-white rounded-[28px] shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto p-5 sm:p-6 border border-sky-100 space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="font-bold text-base text-slate-800">
                                    Upload E-Rapor PDF
                                </h3>
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="p-1 text-slate-400 hover:text-slate-600"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                                        Cari & Pilih Santri
                                    </label>
                                    <input
                                        type="text"
                                        value={santriQuery}
                                        onChange={(e) => setSantriQuery(e.target.value)}
                                        placeholder="Ketik nama atau NIS untuk filter..."
                                        className="w-full border border-slate-200 rounded-2xl px-3.5 py-2 text-xs mb-1.5"
                                    />
                                    <select
                                        value={data.nis}
                                        onChange={(e) => setData("nis", e.target.value)}
                                        className="w-full border border-slate-200 rounded-2xl px-3.5 py-2 text-xs bg-white"
                                        required
                                    >
                                        <option value="">-- Pilih Santri --</option>
                                        {filteredSantris.map((s) => (
                                            <option key={s.nis} value={s.nis}>
                                                {s.nis} - {s.nama_lengkap}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.nis && (
                                        <p className="text-[11px] text-red-500 mt-1">
                                            {errors.nis}
                                        </p>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-2.5">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                                            Semester
                                        </label>
                                        <select
                                            value={data.semester}
                                            onChange={(e) => {
                                                const nextSemester = e.target.value;
                                                setData((prev) => ({
                                                    ...prev,
                                                    semester: nextSemester,
                                                    judul: judulManual
                                                        ? prev.judul
                                                        : buildJudul(
                                                              nextSemester,
                                                              prev.tahun_ajaran
                                                          ),
                                                }));
                                            }}
                                            className="w-full border border-slate-200 rounded-2xl px-3.5 py-2 text-xs bg-white"
                                        >
                                            <option value="Gasal">Gasal</option>
                                            <option value="Genap">Genap</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                                            Tahun Ajaran
                                        </label>
                                        <select
                                            value={data.tahun_ajaran}
                                            onChange={(e) => {
                                                const nextTahun = e.target.value;
                                                setData((prev) => ({
                                                    ...prev,
                                                    tahun_ajaran: nextTahun,
                                                    judul: judulManual
                                                        ? prev.judul
                                                        : buildJudul(
                                                              prev.semester,
                                                              nextTahun
                                                          ),
                                                }));
                                            }}
                                            className="w-full border border-slate-200 rounded-2xl px-3.5 py-2 text-xs bg-white"
                                            required
                                        >
                                            {tahunAjaranOptions.map((ta) => (
                                                <option key={ta} value={ta}>
                                                    {ta}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                                        Judul Rapor
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Contoh: Rapor Semester Gasal 2026/2027"
                                        value={data.judul}
                                        onChange={(e) => {
                                            setJudulManual(e.target.value.trim() !== "");
                                            setData("judul", e.target.value);
                                        }}
                                        className="w-full border border-slate-200 rounded-2xl px-3.5 py-2 text-xs"
                                        required
                                    />
                                    {errors.judul && (
                                        <p className="text-[11px] text-red-500 mt-1">
                                            {errors.judul}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                                        File PDF (Maks. 10MB)
                                    </label>
                                    <input
                                        type="file"
                                        accept="application/pdf,.pdf"
                                        onChange={(e) =>
                                            setData("file", e.target.files?.[0] || null)
                                        }
                                        className="w-full border border-slate-200 rounded-2xl px-3 py-2 text-xs file:mr-3 file:py-1 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-sky-50 file:text-[#3D7ABA]"
                                        required
                                    />
                                    {errors.file && (
                                        <p className="text-[11px] text-red-500 mt-1">
                                            {errors.file}
                                        </p>
                                    )}
                                </div>

                                <div className="flex gap-2 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        className="flex-1 border border-slate-200 py-2.5 rounded-2xl text-xs font-semibold text-slate-600"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="flex-1 bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white py-2.5 rounded-2xl text-xs font-semibold shadow-md disabled:opacity-60"
                                    >
                                        {processing ? "Mengunggah..." : "Simpan"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {showJadwalModal && isAdmin && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <div
                            className="absolute inset-0 bg-black/50"
                            onClick={() => setShowJadwalModal(false)}
                        />
                        <div className="relative bg-white rounded-[28px] shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto p-5 sm:p-6 border border-sky-100 space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="font-bold text-base text-slate-800">
                                    Jadwal Unduh E-Rapor
                                </h3>
                                <button
                                    type="button"
                                    onClick={() => setShowJadwalModal(false)}
                                    className="p-1 text-slate-400 hover:text-slate-600"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <form onSubmit={handleJadwalSubmit} className="space-y-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                                        Mulai Dibuka
                                    </label>
                                    <input
                                        type="datetime-local"
                                        value={jadwalForm.data.buka_mulai}
                                        onChange={(e) =>
                                            jadwalForm.setData(
                                                "buka_mulai",
                                                e.target.value
                                            )
                                        }
                                        className="w-full border border-slate-200 rounded-2xl px-3.5 py-2 text-xs"
                                        required
                                    />
                                    {jadwalForm.errors.buka_mulai && (
                                        <p className="text-[11px] text-red-500 mt-1">
                                            {jadwalForm.errors.buka_mulai}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                                        Batas Ditutup
                                    </label>
                                    <input
                                        type="datetime-local"
                                        value={jadwalForm.data.buka_selesai}
                                        onChange={(e) =>
                                            jadwalForm.setData(
                                                "buka_selesai",
                                                e.target.value
                                            )
                                        }
                                        className="w-full border border-slate-200 rounded-2xl px-3.5 py-2 text-xs"
                                        required
                                    />
                                    {jadwalForm.errors.buka_selesai && (
                                        <p className="text-[11px] text-red-500 mt-1">
                                            {jadwalForm.errors.buka_selesai}
                                        </p>
                                    )}
                                </div>

                                <div className="flex gap-2 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setShowJadwalModal(false)}
                                        className="flex-1 border border-slate-200 py-2.5 rounded-2xl text-xs font-semibold text-slate-600"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={jadwalForm.processing}
                                        className="flex-1 bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white py-2.5 rounded-2xl text-xs font-semibold shadow-md disabled:opacity-60"
                                    >
                                        {jadwalForm.processing
                                            ? "Menyimpan..."
                                            : "Simpan"}
                                    </button>
                                </div>

                                {jadwal?.buka_mulai && (
                                    <button
                                        type="button"
                                        onClick={handleTutupAkses}
                                        className="w-full border border-red-200 text-red-500 hover:bg-red-50 py-2 rounded-2xl text-xs font-semibold transition"
                                    >
                                        Tutup Akses Sekarang
                                    </button>
                                )}
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
