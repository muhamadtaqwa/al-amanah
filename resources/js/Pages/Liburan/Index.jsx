import { useState } from "react";
import { usePage, useForm, router } from "@inertiajs/react";
import toast from "react-hot-toast";
import {
    CalendarDays,
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
} from "lucide-react";
import AppLayout from "@/Layouts/AppLayout";

function formatTanggal(tgl) {
    if (!tgl) return "-";
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(tgl);
    if (!match) return tgl;
    const [, y, m, d] = match;
    const dt = new Date(Number(y), Number(m) - 1, Number(d));
    if (Number.isNaN(dt.getTime())) return tgl;
    return dt.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

export default function Index() {
    const { auth, liburans, santris, filters } = usePage().props;
    const isAdmin = auth.user.role === "admin";
    const isStaff = isAdmin || auth.user.role === "ustadz";
    const canEdit = isAdmin || auth.user.role === "santri";

    const [showModal, setShowModal] = useState(false);
    const [editId, setEditId] = useState(null);
    const [search, setSearch] = useState(filters?.search || "");
    const [statusFilter, setStatusFilter] = useState(filters?.status || "");
    const [santriQuery, setSantriQuery] = useState("");

    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const currentYear = new Date().getFullYear();
    const tahunAjaranOptions = Array.from({ length: 6 }, (_, i) => {
        const start = currentYear + i;
        return `${start}/${start + 1}`;
    });

    const [semester, setSemester] = useState("Gasal");
    const [tahunAjaran, setTahunAjaran] = useState(tahunAjaranOptions[0]);

    const buildNamaLiburan = (sem, ta) => `Libur Semester ${sem} ${ta}`;

    const { data, setData, post, put, processing, reset, errors } = useForm({
        nis: "",
        nama_liburan: buildNamaLiburan("Gasal", tahunAjaranOptions[0]),
        tanggal_pulang: todayStr,
        tanggal_kembali: "",
        penjemput: "",
        keterangan: "",
    });

    const filteredSantris = (santris || []).filter((s) => {
        if (!santriQuery.trim()) return true;
        const q = santriQuery.toLowerCase();
        return (
            s.nama_lengkap.toLowerCase().includes(q) ||
            s.nis.toLowerCase().includes(q)
        );
    });

    const handleFilter = (nextSearch, nextStatus) => {
        router.get(
            "/liburan",
            {
                search: nextSearch || undefined,
                status: nextStatus || undefined,
            },
            { preserveState: true, replace: true }
        );
    };

    const openCreate = () => {
        setEditId(null);
        const defaultSem = "Gasal";
        const defaultTa = tahunAjaranOptions[0];
        setSemester(defaultSem);
        setTahunAjaran(defaultTa);
        reset();
        setData({
            nis: "",
            nama_liburan: buildNamaLiburan(defaultSem, defaultTa),
            tanggal_pulang: todayStr,
            tanggal_kembali: "",
            penjemput: "",
            keterangan: "",
        });
        setSantriQuery("");
        setShowModal(true);
    };

    const openEdit = (item) => {
        setEditId(item.id);
        const match = /^Libur Semester (Gasal|Genap) (\d{4}\/\d{4})$/.exec(
            item.nama_liburan || ""
        );
        const parsedSem = match ? match[1] : "Gasal";
        const parsedTa = match ? match[2] : tahunAjaranOptions[0];
        setSemester(parsedSem);
        setTahunAjaran(parsedTa);
        setData({
            nis: item.nis || "",
            nama_liburan: match
                ? item.nama_liburan
                : buildNamaLiburan(parsedSem, parsedTa),
            tanggal_pulang: item.tanggal_pulang || "",
            tanggal_kembali: item.tanggal_kembali || "",
            penjemput: item.penjemput || "",
            keterangan: item.keterangan || "",
        });
        setSantriQuery("");
        setShowModal(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (editId) {
            put(`/liburan/${editId}`, {
                onSuccess: () => {
                    toast.success("Data liburan diperbarui!");
                    setShowModal(false);
                    setEditId(null);
                    reset();
                },
                onError: () =>
                    toast.error("Gagal memperbarui. Periksa kembali isian Anda."),
            });
        } else {
            post("/liburan", {
                onSuccess: () => {
                    toast.success("Data kepulangan liburan disimpan!");
                    setShowModal(false);
                    reset();
                },
                onError: () =>
                    toast.error("Gagal menyimpan. Periksa kembali isian Anda."),
            });
        }
    };

    const handleTandaiKembali = (id) => {
        router.post(
            `/liburan/${id}/kembali`,
            {},
            {
                onSuccess: () => toast.success("Tanggal kembali dicatat!"),
                onError: () => toast.error("Gagal mencatat tanggal kembali."),
            }
        );
    };

    const handleBatalKembali = (id) => {
        router.post(
            `/liburan/${id}/batal-kembali`,
            {},
            {
                onSuccess: () => toast.success("Status kembali dibatalkan!"),
                onError: () => toast.error("Gagal membatalkan status kembali."),
            }
        );
    };

    const handleDelete = (id) => {
        if (!confirm("Hapus catatan liburan ini?")) return;
        router.delete(`/liburan/${id}`, {
            onSuccess: () => toast.success("Data liburan dihapus!"),
            onError: () => toast.error("Gagal menghapus data."),
        });
    };

    return (
        <AppLayout>
            <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                    <h2 className="text-lg font-bold text-slate-800">
                        {isStaff ? "Liburan Santri" : "Catatan Liburan"}
                    </h2>
                    {canEdit && (
                        <button
                            onClick={openCreate}
                            className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white px-4 py-2 rounded-2xl text-xs font-semibold shadow-md hover:opacity-95 transition shrink-0"
                        >
                            <Plus className="w-4 h-4" />
                            Tambah
                        </button>
                    )}
                </div>

                {isStaff && (
                    <div className="bg-white rounded-3xl border border-sky-100 shadow-sm p-3 flex flex-col sm:flex-row gap-2.5">
                        <div className="relative flex-1">
                            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    handleFilter(e.target.value, statusFilter);
                                }}
                                placeholder="Cari nama santri, NIS, liburan, atau penjemput..."
                                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-2xl focus:outline-none focus:border-[#3D7ABA]"
                            />
                        </div>
                        <select
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value);
                                handleFilter(search, e.target.value);
                            }}
                            className="px-3 py-2 text-xs border border-slate-200 rounded-2xl bg-white focus:outline-none focus:border-[#3D7ABA]"
                        >
                            <option value="">Semua Status</option>
                            <option value="belum">Belum Kembali</option>
                            <option value="sudah">Sudah Kembali</option>
                        </select>
                    </div>
                )}

                {liburans.length === 0 ? (
                    <div className="bg-white rounded-3xl border border-sky-100 shadow-sm p-8 text-center space-y-2">
                        <div className="w-12 h-12 rounded-2xl bg-sky-50 text-[#3D7ABA] flex items-center justify-center mx-auto">
                            <CalendarDays className="w-6 h-6" />
                        </div>
                        <p className="text-sm font-semibold text-slate-700">
                            Belum ada catatan liburan
                        </p>
                        <p className="text-xs text-slate-400">
                            {canEdit
                                ? "Klik tombol Tambah untuk mencatat kepulangan liburan."
                                : "Belum ada catatan kepulangan liburan santri."}
                        </p>
                    </div>
                ) : (
                    <div className="space-y-2.5">
                        {liburans.map((item) => {
                            const sudahKembali =
                                Boolean(item.tanggal_kembali) &&
                                item.tanggal_kembali <= todayStr;
                            return (
                                <div
                                    key={item.id}
                                    className="bg-white rounded-2xl sm:rounded-3xl border border-sky-100 shadow-sm p-3.5 sm:px-4 sm:py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3"
                                >
                                    <div className="min-w-0 flex-1 space-y-1.5">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            <span
                                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                                    sudahKembali
                                                        ? "bg-emerald-50 text-emerald-600"
                                                        : "bg-amber-50 text-amber-600"
                                                }`}
                                            >
                                                {sudahKembali
                                                    ? "Sudah Kembali"
                                                    : "Belum Kembali"}
                                            </span>
                                            {isStaff && (
                                                <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                                                    {item.nis}
                                                </span>
                                            )}
                                        </div>

                                        <div>
                                            <p className="text-sm font-bold text-slate-800 leading-snug">
                                                {item.nama_liburan}
                                            </p>
                                            {isStaff && item.santri && (
                                                <p className="text-xs text-slate-600 font-medium mt-0.5">
                                                    {item.santri.nama_lengkap}
                                                    {item.santri.program_studi
                                                        ? ` (${item.santri.program_studi})`
                                                        : ""}
                                                </p>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-2 gap-2 bg-slate-50 rounded-2xl px-3 py-2 text-xs text-slate-500 sm:bg-transparent sm:p-0 sm:flex sm:flex-wrap sm:gap-x-4 sm:gap-y-0.5">
                                            <div className="sm:flex sm:items-center sm:gap-1">
                                                <span className="block text-[10px] text-slate-400 sm:inline sm:text-xs sm:text-slate-500">
                                                    Pulang<span className="hidden sm:inline">:</span>
                                                </span>
                                                <strong className="text-slate-700 font-semibold">
                                                    {formatTanggal(item.tanggal_pulang)}
                                                </strong>
                                            </div>
                                            <div className="sm:flex sm:items-center sm:gap-1">
                                                <span className="block text-[10px] text-slate-400 sm:inline sm:text-xs sm:text-slate-500">
                                                    Kembali<span className="hidden sm:inline">:</span>
                                                </span>
                                                <strong
                                                    className={`font-semibold ${
                                                        sudahKembali
                                                            ? "text-emerald-600"
                                                            : "text-amber-600"
                                                    }`}
                                                >
                                                    {sudahKembali
                                                        ? formatTanggal(item.tanggal_kembali)
                                                        : "Belum diisi"}
                                                </strong>
                                            </div>
                                        </div>

                                        {(item.penjemput || item.keterangan) && (
                                            <p className="text-[11px] text-slate-400">
                                                {item.penjemput
                                                    ? `Penjemput: ${item.penjemput}`
                                                    : ""}
                                                {item.penjemput && item.keterangan
                                                    ? " • "
                                                    : ""}
                                                {item.keterangan || ""}
                                            </p>
                                        )}
                                    </div>

                                    {canEdit && (
                                        <div className="flex items-center gap-1.5 w-full sm:w-auto pt-2.5 border-t border-slate-100 sm:pt-0 sm:border-t-0 shrink-0">
                                            {!sudahKembali ? (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleTandaiKembali(item.id)
                                                    }
                                                    className="flex-1 sm:flex-initial inline-flex items-center justify-center px-3.5 py-2 rounded-2xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold transition"
                                                >
                                                    Sudah Kembali
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleBatalKembali(item.id)
                                                    }
                                                    className="flex-1 sm:flex-initial inline-flex items-center justify-center px-3.5 py-2 rounded-2xl bg-amber-50 text-amber-700 hover:bg-amber-100 text-xs font-semibold transition"
                                                >
                                                    Batalkan
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => openEdit(item)}
                                                className="p-2 rounded-2xl bg-sky-50/70 sm:bg-transparent text-slate-600 sm:text-slate-500 hover:bg-sky-50 hover:text-[#3D7ABA] transition"
                                                title="Edit"
                                            >
                                                <Pencil className="w-4 h-4" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(item.id)}
                                                className="p-2 rounded-2xl bg-red-50/70 sm:bg-transparent text-red-500 hover:bg-red-50 transition"
                                                title="Hapus"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}

                {showModal && canEdit && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <div
                            className="absolute inset-0 bg-black/50"
                            onClick={() => setShowModal(false)}
                        />
                        <div className="relative bg-white rounded-[28px] shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto p-5 sm:p-6 border border-sky-100 space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="font-bold text-base text-slate-800">
                                    {editId
                                        ? "Edit Catatan Liburan"
                                        : "Catat Kepulangan Liburan"}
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
                                {isAdmin && (
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                                            Santri
                                        </label>
                                        <input
                                            type="text"
                                            value={santriQuery}
                                            onChange={(e) =>
                                                setSantriQuery(e.target.value)
                                            }
                                            placeholder="Ketik nama atau NIS untuk filter..."
                                            className="w-full border border-slate-200 rounded-2xl px-3.5 py-2 text-xs mb-1.5"
                                        />
                                        <select
                                            value={data.nis}
                                            onChange={(e) =>
                                                setData("nis", e.target.value)
                                            }
                                            className="w-full border border-slate-200 rounded-2xl px-3.5 py-2 text-xs bg-white"
                                            required
                                        >
                                            <option value="">
                                                -- Pilih Santri --
                                            </option>
                                            {filteredSantris.map((s) => (
                                                <option
                                                    key={s.nis}
                                                    value={s.nis}
                                                >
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
                                )}

                                <div className="space-y-1.5">
                                    <div className="grid grid-cols-2 gap-2.5">
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-600 mb-1">
                                                Semester
                                            </label>
                                            <select
                                                value={semester}
                                                onChange={(e) => {
                                                    const nextSem = e.target.value;
                                                    setSemester(nextSem);
                                                    setData(
                                                        "nama_liburan",
                                                        buildNamaLiburan(
                                                            nextSem,
                                                            tahunAjaran
                                                        )
                                                    );
                                                }}
                                                className="w-full border border-slate-200 rounded-2xl px-3.5 py-2 text-xs bg-white"
                                            >
                                                <option value="Gasal">
                                                    Gasal
                                                </option>
                                                <option value="Genap">
                                                    Genap
                                                </option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-600 mb-1">
                                                Tahun Ajaran
                                            </label>
                                            <select
                                                value={tahunAjaran}
                                                onChange={(e) => {
                                                    const nextTa = e.target.value;
                                                    setTahunAjaran(nextTa);
                                                    setData(
                                                        "nama_liburan",
                                                        buildNamaLiburan(
                                                            semester,
                                                            nextTa
                                                        )
                                                    );
                                                }}
                                                className="w-full border border-slate-200 rounded-2xl px-3.5 py-2 text-xs bg-white"
                                            >
                                                {(tahunAjaranOptions.includes(
                                                    tahunAjaran
                                                )
                                                    ? tahunAjaranOptions
                                                    : [
                                                          tahunAjaran,
                                                          ...tahunAjaranOptions,
                                                      ]
                                                ).map((ta) => (
                                                    <option key={ta} value={ta}>
                                                        {ta}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                    <p className="text-[11px] text-[#3D7ABA] font-medium px-1">
                                        Periode: {data.nama_liburan}
                                    </p>
                                    {errors.nama_liburan && (
                                        <p className="text-[11px] text-red-500">
                                            {errors.nama_liburan}
                                        </p>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-2.5">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                                            Tanggal Pulang
                                        </label>
                                        <input
                                            type="date"
                                            value={data.tanggal_pulang}
                                            onChange={(e) =>
                                                setData(
                                                    "tanggal_pulang",
                                                    e.target.value
                                                )
                                            }
                                            className="w-full border border-slate-200 rounded-2xl px-3.5 py-2 text-xs"
                                            required
                                        />
                                        {errors.tanggal_pulang && (
                                            <p className="text-[11px] text-red-500 mt-1">
                                                {errors.tanggal_pulang}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                                            Tanggal Kembali
                                        </label>
                                        <input
                                            type="date"
                                            value={data.tanggal_kembali}
                                            onChange={(e) =>
                                                setData(
                                                    "tanggal_kembali",
                                                    e.target.value
                                                )
                                            }
                                            className="w-full border border-slate-200 rounded-2xl px-3.5 py-2 text-xs"
                                        />
                                        {errors.tanggal_kembali && (
                                            <p className="text-[11px] text-red-500 mt-1">
                                                {errors.tanggal_kembali}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                                        Penjemput (Opsional)
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Contoh: Orang Tua / Wali"
                                        value={data.penjemput}
                                        onChange={(e) =>
                                            setData("penjemput", e.target.value)
                                        }
                                        className="w-full border border-slate-200 rounded-2xl px-3.5 py-2 text-xs"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                                        Keterangan (Opsional)
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Catatan tambahan..."
                                        value={data.keterangan}
                                        onChange={(e) =>
                                            setData("keterangan", e.target.value)
                                        }
                                        className="w-full border border-slate-200 rounded-2xl px-3.5 py-2 text-xs"
                                    />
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
                                        {processing
                                            ? "Menyimpan..."
                                            : editId
                                            ? "Update"
                                            : "Simpan"}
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
