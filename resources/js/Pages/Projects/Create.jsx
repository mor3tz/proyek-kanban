import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import ButtonBackShow from "@/Components/ButtonBackShow";
import { Head } from "@inertiajs/react";
import { useForm } from "@inertiajs/react";
export default function AddProjects() {
    const { data, setData, post, processing, errors } = useForm({
        name: "",
        description: "",
        deadline: "",
        status: "",
    });

    const addProject = (e) => {
        e.preventDefault();
        post(route("projects.store"));
    };

    const status = [
        {
            id: 1,
            name: "Ongoing",
        },
        {
            id: 2,
            name: "Pending",
        },
    ];

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">
                            Projects
                        </p>
                        <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
                            Buat proyek baru
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm text-slate-600">
                            Tambahkan nama, deskripsi, deadline, dan status awal
                            agar board bisa langsung dipakai tim.
                        </p>
                    </div>
                </div>
            }
        >
            <Head title="Create Project" />

            <div className="min-h-full bg-[radial-gradient(circle_at_top,_rgba(23,114,167,0.12),_transparent_35%),linear-gradient(180deg,_#f8fafc_0%,_#eef4f9_100%)]">
                <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
                    <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
                        <aside className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-950 text-white shadow-xl">
                            <div className="bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.25),_transparent_40%),linear-gradient(180deg,_rgba(15,23,42,0.98)_0%,_rgba(15,23,42,0.92)_100%)] p-6 sm:p-8">
                                <span className="inline-flex rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-sky-200">
                                    Project setup
                                </span>

                                <h2 className="mt-5 text-2xl font-bold leading-tight sm:text-3xl">
                                    Susun proyek dengan struktur yang jelas
                                    sejak awal.
                                </h2>

                                <p className="mt-4 max-w-md text-sm leading-6 text-slate-300">
                                    Form ini dirancang untuk input cepat, aman,
                                    dan tetap nyaman dibaca saat bekerja dari
                                    sidebar dashboard.
                                </p>

                                <div className="mt-8 grid gap-3 sm:grid-cols-2">
                                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                                        <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
                                            Langkah 1
                                        </p>
                                        <p className="mt-2 text-sm font-medium text-white">
                                            Isi nama proyek dan tujuan utama.
                                        </p>
                                    </div>
                                    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                                        <p className="text-xs uppercase tracking-[0.25em] text-slate-400">
                                            Langkah 2
                                        </p>
                                        <p className="mt-2 text-sm font-medium text-white">
                                            Tentukan deadline dan status awal.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </aside>

                        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                            <div className="mb-6 flex items-start justify-between gap-4">
                                <div>
                                    <h3 className="text-xl font-bold text-slate-900">
                                        Project details
                                    </h3>
                                    <p className="mt-1 text-sm text-slate-600">
                                        Lengkapi form di bawah untuk membuat
                                        proyek baru.
                                    </p>
                                </div>
                                <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Draft form
                                </div>
                            </div>

                            <form onSubmit={addProject} className="space-y-5">
                                <div>
                                    <label
                                        htmlFor="name"
                                        className="mb-2 block text-sm font-semibold text-slate-700"
                                    >
                                        Nama proyek
                                    </label>
                                    <input
                                        id="name"
                                        type="text"
                                        name="name"
                                        placeholder="Contoh: Redesign dashboard internal"
                                        value={data.name}
                                        onChange={(e) =>
                                            setData("name", e.target.value)
                                        }
                                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#1772A7] focus:bg-white focus:ring-4 focus:ring-sky-100"
                                    />
                                    {errors.name && (
                                        <p className="mt-2 text-sm text-red-600">
                                            {errors.name}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label
                                        htmlFor="description"
                                        className="mb-2 block text-sm font-semibold text-slate-700"
                                    >
                                        Deskripsi
                                    </label>
                                    <textarea
                                        id="description"
                                        name="description"
                                        placeholder="Jelaskan tujuan, scope, atau catatan penting proyek"
                                        value={data.description}
                                        onChange={(e) =>
                                            setData(
                                                "description",
                                                e.target.value,
                                            )
                                        }
                                        rows={5}
                                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#1772A7] focus:bg-white focus:ring-4 focus:ring-sky-100"
                                    />
                                    {errors.description && (
                                        <p className="mt-2 text-sm text-red-600">
                                            {errors.description}
                                        </p>
                                    )}
                                </div>

                                <div className="grid gap-5 md:grid-cols-2">
                                    <div>
                                        <label
                                            htmlFor="deadline"
                                            className="mb-2 block text-sm font-semibold text-slate-700"
                                        >
                                            Deadline
                                        </label>
                                        <input
                                            id="deadline"
                                            type="date"
                                            name="deadline"
                                            value={data.deadline}
                                            onChange={(e) =>
                                                setData(
                                                    "deadline",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-[#1772A7] focus:bg-white focus:ring-4 focus:ring-sky-100"
                                        />
                                        {errors.deadline && (
                                            <p className="mt-2 text-sm text-red-600">
                                                {errors.deadline}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="status"
                                            className="mb-2 block text-sm font-semibold text-slate-700"
                                        >
                                            Status awal
                                        </label>
                                        <select
                                            id="status"
                                            value={data.status}
                                            onChange={(e) =>
                                                setData(
                                                    "status",
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-[#1772A7] focus:bg-white focus:ring-4 focus:ring-sky-100"
                                        >
                                            <option value="">
                                                Pilih status
                                            </option>
                                            {status.map((item) => (
                                                <option
                                                    value={item.name}
                                                    key={item.id}
                                                >
                                                    {item.name}
                                                </option>
                                            ))}
                                        </select>
                                        {errors.status && (
                                            <p className="mt-2 text-sm text-red-600">
                                                {errors.status}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
                                    <ButtonBackShow />

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#1772A7] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#125d89] disabled:cursor-not-allowed disabled:opacity-70"
                                    >
                                        {processing
                                            ? "Menyimpan..."
                                            : "Buat Proyek"}
                                    </button>
                                </div>
                            </form>
                        </section>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
