import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import Header from "@/Components/Header";
import { Head, Link, usePage } from "@inertiajs/react";

export default function Dashboard({
    summaryCards = [],
    activityFeed = [],
    projectProgress = [],
    recentProjects = [],
    dashboardMeta = {},
}) {
    const user = usePage().props.auth.user;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">
                            Overview
                        </p>
                        <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
                            Dashboard
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm text-slate-600">
                            Ringkasan proyek, tugas, dan aktivitas tim dalam
                            satu tempat.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <Header />
                    </div>
                </div>
            }
        >
            <Head title="Dashboard" />

            <div className="min-h-full bg-[radial-gradient(circle_at_top,_rgba(23,114,167,0.12),_transparent_35%),linear-gradient(180deg,_#f8fafc_0%,_#eef4f9_100%)]">
                <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
                    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
                            <div className="relative overflow-hidden bg-[linear-gradient(135deg,_#0f172a_0%,_#0b3a57_55%,_#1772A7_100%)] p-6 text-white sm:p-8">
                                <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/10 blur-2xl" />
                                <div className="absolute -bottom-16 right-12 h-44 w-44 rounded-full bg-sky-300/20 blur-3xl" />

                                <div className="relative z-10 max-w-2xl">
                                    <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-sky-100">
                                        Team workspace
                                    </span>
                                    <h2 className="mt-5 text-3xl font-bold leading-tight sm:text-4xl">
                                        Selamat datang,{" "}
                                        {user?.name?.split(" ")[0] || "User"}.
                                    </h2>
                                    <p className="mt-4 max-w-xl text-sm leading-6 text-slate-200 sm:text-base">
                                        Pantau proyek yang bergerak cepat, cek
                                        task yang butuh perhatian, dan lanjutkan
                                        kerja tanpa kehilangan konteks.
                                    </p>

                                    <div className="mt-6 flex flex-wrap items-center gap-3">
                                        <Link
                                            href={route("projects.create")}
                                            className="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-black/10 transition hover:-translate-y-0.5"
                                        >
                                            <i className="ri-add-line text-base" />
                                            Buat proyek
                                        </Link>
                                        <Link
                                            href={route("projects.index")}
                                            className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/15"
                                        >
                                            <i className="ri-kanban-view text-base" />
                                            Buka projects
                                        </Link>
                                    </div>
                                </div>
                            </div>

                            <div className="grid gap-4 bg-slate-50 p-6 sm:p-8">
                                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                                    <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-400">
                                        Today focus
                                    </p>
                                    <div className="mt-3 flex items-end justify-between gap-4">
                                        <div>
                                            <p className="text-3xl font-bold text-slate-900">
                                                {dashboardMeta.deadlineSoonProjects ??
                                                    0}
                                            </p>
                                            <p className="mt-1 text-sm text-slate-600">
                                                projects need attention this
                                                week
                                            </p>
                                        </div>
                                        <div className="rounded-2xl bg-amber-50 px-4 py-3 text-amber-700">
                                            <i className="ri-alarm-warning-line text-2xl" />
                                        </div>
                                    </div>
                                </div>

                                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                                    <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-400">
                                        Weekly throughput
                                    </p>
                                    <div className="mt-4 space-y-3">
                                        {[72, 48, 86, 63, 91, 54, 77].map(
                                            (value, index) => (
                                                <div
                                                    key={index}
                                                    className="space-y-1"
                                                >
                                                    <div className="flex items-center justify-between text-xs text-slate-500">
                                                        <span>
                                                            Day {index + 1}
                                                        </span>
                                                        <span>{value}%</span>
                                                    </div>
                                                    <div className="h-2 rounded-full bg-slate-100">
                                                        <div
                                                            className="h-2 rounded-full bg-gradient-to-r from-[#1772A7] to-sky-400"
                                                            style={{
                                                                width: `${value}%`,
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            ),
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {summaryCards.map((card) => (
                            <article
                                key={card.label}
                                className="group rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <p className="text-sm font-medium text-slate-500">
                                            {card.label}
                                        </p>
                                        <p className="mt-2 text-3xl font-bold text-slate-900">
                                            {card.value}
                                        </p>
                                    </div>
                                    <div
                                        className={`rounded-2xl bg-gradient-to-br ${card.tone} p-3 text-white shadow-sm`}
                                    >
                                        <i className={`${card.icon} text-xl`} />
                                    </div>
                                </div>
                                <p className="mt-4 text-sm text-slate-600">
                                    {card.note}
                                </p>
                            </article>
                        ))}
                    </section>

                    <section className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <h3 className="text-xl font-bold text-slate-900">
                                        Activity feed
                                    </h3>
                                    <p className="mt-1 text-sm text-slate-600">
                                        Update terbaru dari board dan tim.
                                    </p>
                                </div>
                                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Live
                                </span>
                            </div>

                            <div className="mt-5 space-y-3">
                                {activityFeed.map((item) => (
                                    <div
                                        key={item.title}
                                        className="flex items-start gap-4 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-4"
                                    >
                                        <div
                                            className={`mt-0.5 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] ${item.tone}`}
                                        >
                                            Update
                                        </div>
                                        <div>
                                            <p className="font-semibold text-slate-900">
                                                {item.title}
                                            </p>
                                            <p className="mt-1 text-sm text-slate-500">
                                                {item.meta}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </article>

                        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <h3 className="text-xl font-bold text-slate-900">
                                        Project progress
                                    </h3>
                                    <p className="mt-1 text-sm text-slate-600">
                                        Snapshot progress beberapa project
                                        aktif.
                                    </p>
                                </div>
                                <i className="ri-bar-chart-2-line text-2xl text-slate-400" />
                            </div>

                            <div className="mt-5 space-y-4">
                                {projectProgress.map((project) => (
                                    <div
                                        key={project.name}
                                        className="rounded-2xl border border-slate-100 bg-slate-50 p-4"
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <div>
                                                <p className="font-semibold text-slate-900">
                                                    {project.name}
                                                </p>
                                                <p className="mt-1 text-sm text-slate-500">
                                                    {project.status}
                                                </p>
                                            </div>
                                            <span className="text-sm font-semibold text-slate-700">
                                                {project.progress}%
                                            </span>
                                        </div>
                                        <div className="mt-3 h-2 rounded-full bg-white">
                                            <div
                                                className="h-2 rounded-full bg-gradient-to-r from-[#1772A7] via-sky-500 to-cyan-400"
                                                style={{
                                                    width: `${project.progress}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-5 rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4">
                                <p className="text-sm font-semibold text-slate-900">
                                    Next action
                                </p>
                                <p className="mt-1 text-sm text-slate-600">
                                    Buka project yang paling dekat deadline
                                    untuk update board lebih cepat.
                                </p>
                            </div>
                        </article>
                    </section>

                    {recentProjects.length > 0 && (
                        <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <h3 className="text-xl font-bold text-slate-900">
                                        Recent projects
                                    </h3>
                                    <p className="mt-1 text-sm text-slate-600">
                                        Project terbaru dari database.
                                    </p>
                                </div>
                                <Link
                                    href={route("projects.index")}
                                    className="text-sm font-semibold text-[#1772A7] transition hover:text-[#125d89]"
                                >
                                    Lihat semua
                                </Link>
                            </div>

                            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                {recentProjects.map((project) => (
                                    <article
                                        key={project.id}
                                        className="rounded-2xl border border-slate-100 bg-slate-50 p-5"
                                    >
                                        <div className="flex items-start justify-between">
                                            <div>
                                                {project.name.length > 10 ? (
                                                    <h4 className="truncate text-lg font-bold text-slate-900">
                                                        {project.name.substring(
                                                            0,
                                                            18,
                                                        ) + "..."}
                                                    </h4>
                                                ) : (
                                                    <h4 className="truncate text-lg font-bold text-slate-900">
                                                        {project.name}
                                                    </h4>
                                                )}
                                                {project.description.length > 30 ? (
                                                    <p className="mt-1 text-sm text-slate-600 truncate">
                                                        {project.description.substring(
                                                            0,
                                                            30,
                                                        ) + "..."}
                                                    </p>
                                                ) : (
                                                    <p className="mt-1 text-sm text-slate-600">
                                                        {project.description ||
                                                            "Tidak ada deskripsi."}
                                                    </p>
                                                )}  
                                            </div>
                                            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                                {project.status}
                                            </span>
                                        </div>

                                        <div className="mt-4 space-y-2 text-sm text-slate-600">
                                            <div className="flex items-center justify-between gap-3">
                                                <span>Deadline</span>
                                                <span className="font-semibold text-slate-800">
                                                    {project.deadline}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between gap-3">
                                                <span>Task count</span>
                                                <span className="font-semibold text-slate-800">
                                                    {project.taskCount}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="mt-4 h-2 rounded-full bg-white">
                                            <div
                                                className="h-2 rounded-full bg-gradient-to-r from-[#1772A7] via-sky-500 to-cyan-400"
                                                style={{
                                                    width: `${project.progress}%`,
                                                }}
                                            />
                                        </div>
                                    </article>
                                ))}
                            </div>
                        </section>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
