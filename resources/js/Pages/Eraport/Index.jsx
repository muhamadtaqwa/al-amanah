import { useState } from "react";
import { usePage, useForm, router } from "@inertiajs/react";
import toast from "react-hot-toast";
import {
    FileText,
    Upload,
    Download,
    Trash2,
    Search,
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
    const { auth, eraports, santris, filters } = usePage().props;
    const isAdmin = auth.user.role === "admin";

    const [showModal, setShowModal] = useState(false);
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
                toast.error("Gagal mengunggah E-Rapor. Pastikan file berformat PDF (maks 10MB).");
            },
        });
    };

    const handleDelete = (id) => {
        if (!confirm("Hapus file E-Rapor ini?")) return;
        router.delete(`/eraport/${id}`, {
            onSuccess: () => toast.success("E-Rapor berhasil dihapus!"),
            onError: () => toast.error("Gagal menghapus E-Rapor."),
        });
    };

    return (
        <AppLayout>
            <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                    <h2 className="text-lg font-bold text-slate-800">
                        {isAdmin ? "E-Rapor Santri" : "E-Rapor Saya"}
                    </h2>
                    {isAdmin && (
                        <button
                            onClick={() => setShowModal(true)}
                            className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white px-4 py-2 rounded-2xl text-xs font-semibold shadow-md hover:opacity-95 transition shrink-0"
                        >
                            <Upload className="w-4 h-4" />
                            Upload PDF
                        </button>
                    )}
                </div>

                {isAdmin && (
                    <div className="bg-white rounded-3xl border border-sky-100 shadow-sm p-3 flex flex-col sm:flex-row gap-2.5">
                        <div className="relative flex-1">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    handleFilter(e.target.value, semesterFilter);
                                }}
                                placeholder="Cari nama santri, NIS, judul, atau tahun ajaran..."
                                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-2xl focus:outline-none focus:border-[#3D7ABA]"
                            />
                        </div>
                        <select
                            value={semesterFilter}
                            onChange={(e) => {
                                setSemesterFilter(e.target.value);
                                handleFilter(search, e.target.value);
                            }}
                            className="px-3 py-2 text-xs border border-slate-200 rounded-2xl bg-white focus:outline-none focus:border-[#3D7ABA]"
                        >
                            <option value="">Semua Semester</option>
                            <option value="Gasal">Gasal</option>
                            <option value="Genap">Genap</option>
                        </select>
                    </div>
                )}

                {eraports.length === 0 ? (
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
                                : "Rapor PDF Anda belum diunggah oleh admin."}
                        </p>
                    </div>
                ) : (
                    <div className="space-y-2.5">
                        {eraports.map((item) => (
                            <div
                                key={item.id}
                                className="bg-white rounded-2xl sm:rounded-3xl border border-sky-100 shadow-sm p-3.5 sm:px-4 sm:py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3"
                            >
                                <div className="flex items-start gap-3 min-w-0">
                                    <div className="w-10 h-10 rounded-2xl bg-sky-50 text-[#3D7ABA] flex items-center justify-center shrink-0 mt-0.5">
                                        <FileText className="w-5 h-5" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-50 text-[#3D7ABA]">
                                                {item.semester} • {item.tahun_ajaran}
                                            </span>
                                            {isAdmin && (
                                                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                                                    {item.nis}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-sm font-bold text-slate-800 mt-1 leading-snug">
                                            {item.judul}
                                        </p>
                                        {isAdmin && item.santri && (
                                            <p className="text-xs text-slate-600 font-medium mt-0.5">
                                                {item.santri.nama_lengkap}
                                                {item.santri.program_studi
                                                    ? ` (${item.santri.program_studi})`
                                                    : ""}
                                            </p>
                                        )}
                                        <p className="text-[11px] text-slate-400 mt-0.5">
                                            {formatFileSize(item.file_size)} •{" "}
                                            {formatDate(item.created_at)}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 w-full sm:w-auto pt-2.5 border-t border-slate-100 sm:pt-0 sm:border-t-0 shrink-0">
                                    <a
                                        href={`/eraport/${item.id}/download`}
                                        className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-2xl bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white text-xs font-semibold shadow-sm hover:opacity-95 transition"
                                    >
                                        <Download className="w-3.5 h-3.5" />
                                        Unduh PDF
                                    </a>
                                    {isAdmin && (
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(item.id)}
                                            className="p-2 rounded-2xl bg-red-50/70 sm:bg-transparent text-red-500 hover:bg-red-50 transition"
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
            </div>
        </AppLayout>
    );
}
