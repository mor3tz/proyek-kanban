import React from "react";
import { Link } from "@inertiajs/react";

export default function ProjectCard({ project, onOptionsClick }) {
    const statusTone = {
        active: "bg-emerald-50 text-emerald-700 border-emerald-200",
        pending: "bg-amber-50 text-amber-700 border-amber-200",
        completed: "bg-slate-100 text-slate-700 border-slate-200",
    };

    const statusKey = (project.status || "active").toLowerCase();

    return (
        <article className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
            <div className="h-2 bg-gradient-to-r from-[#1772A7] via-sky-500 to-cyan-400" />

            <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <h2 className="truncate text-lg font-bold text-slate-900">
                            {project.name}
                        </h2>
                        <p className="mt-1 line-clamp-2 text-sm leading-6 text-slate-600 truncate">
                            {project.description || "Tidak ada deskripsi."}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => onOptionsClick?.(project)}
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700"
                        aria-label="Project actions"
                    >
                        <i className="ri-more-2-line text-lg" />
                    </button>
                </div>

                <div className="mt-4 grid gap-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                            Deadline
                        </span>
                        <span className="font-semibold text-slate-700">
                            {project.deadline || "Belum ditentukan"}
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                            Status
                        </span>
                        <span
                            className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${statusTone[statusKey] || statusTone.active}`}
                        >
                            {project.status || "active"}
                        </span>
                    </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3">
                    <span className="text-xs text-slate-500">
                        Klik untuk membuka board proyek
                    </span>
                    <Link
                        href={route("projects.show", project.id)}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#1772A7] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#125d89]"
                    >
                        Details
                        <i className="ri-arrow-right-line" />
                    </Link>
                </div>
            </div>
        </article>
    );
}
