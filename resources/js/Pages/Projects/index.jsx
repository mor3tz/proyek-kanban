import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, Link, router, useForm } from "@inertiajs/react"; // 🌟 Tambah useForm
import ProjectCard from "@/Components/ProjectCard";
import { useState } from "react";

export default function Project({
    projects,
    invitations = [],
    dateFormat,
    auth,
}) {
    const addNewProject = () => {
        router.visit(route("projects.create"));
    };

    const handleAccept = (projectId) => {
        router.post(route("members.accept", projectId));
    };

    const handleReject = (projectId) => {
        if (confirm("Are you sure you want to reject this invitation?")) {
            router.post(route("members.reject", projectId));
        }
    };

    const [selectedProject, setSelectedProject] = useState(null);
    const [showOptionModal, setShowOptionModal] = useState(false);

    // 🌟 STATE BARU: Untuk mengontrol modal Edit Project
    const [isEditingProject, setIsEditingProject] = useState(false);

    // 🌟 FORM HELPER INERTIA: Untuk menampung payload edit data
    const editForm = useForm({
        name: "",
        description: "",
        deadline: "",
        status: "",
    });

    const openProjectOptions = (project) => {
        setSelectedProject(project);
        setShowOptionModal(true);
    };

    const closeProjectOptions = () => {
        setSelectedProject(null);
        setShowOptionModal(false);
    };

    // 🌟 FUNGSI BARU: Memicu pembukaan form edit dan mengisi datanya otomatis
    const handleEditClick = () => {
        if (!selectedProject) return;

        // Isi data form dengan value proyek saat ini
        editForm.setData({
            name: selectedProject.name,
            description: selectedProject.description || "",
            deadline: selectedProject.deadline || "",
            status: selectedProject.status || "ongoing",
        });

        setShowOptionModal(false); // Tutup opsi modal utama
        setIsEditingProject(true); // Buka modal edit formulir
    };

    // 🌟 FUNGSI BARU: Mengirim request update ke Laravel backend
    const handleUpdateProject = (e) => {
        e.preventDefault();

        editForm.put(route("projects.update", selectedProject.id), {
            onSuccess: () => {
                setIsEditingProject(false);
                setSelectedProject(null);
                editForm.reset();
            },
        });
    };

    const activeProjects = projects?.length ?? 0;
    const pendingInvitations = invitations?.length ?? 0;

    return (
        <AuthenticatedLayout
            header={
                <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">
                            Workspace
                        </p>
                        <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
                            Projects
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm text-slate-600">
                            Kelola proyek aktif, terima undangan tim, dan buka
                            detail kerja tanpa berpindah halaman.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                                Proyek aktif
                            </p>
                            <p className="mt-1 text-2xl font-bold text-slate-900">
                                {activeProjects}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 shadow-sm">
                            <p className="text-[11px] font-medium uppercase tracking-wider text-amber-700">
                                Undangan masuk
                            </p>
                            <p className="mt-1 text-2xl font-bold text-amber-900">
                                {pendingInvitations}
                            </p>
                        </div>
                    </div>
                </div>
            }
        >
            <Head title="Project" />
            <div className="min-h-full bg-[radial-gradient(circle_at_top,_rgba(23,114,167,0.12),_transparent_35%),linear-gradient(180deg,_#f8fafc_0%,_#eef4f9_100%)]">
                <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
                    <div className="mb-8 flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white/80 p-5 shadow-sm backdrop-blur lg:flex-row lg:items-center lg:justify-between">
                        <div className="space-y-1">
                            <p className="text-sm font-semibold text-slate-500">
                                Quick actions
                            </p>
                            <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
                                <span className="rounded-full bg-slate-100 px-3 py-1">
                                    {activeProjects} projects
                                </span>
                                <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-800">
                                    {pendingInvitations} invitations
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={addNewProject}
                                className="inline-flex items-center gap-2 rounded-xl bg-[#1772A7] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#125d89]"
                            >
                                <i className="ri-add-line text-base"></i>
                                Buat Proyek
                            </button>
                        </div>
                    </div>

                    {invitations.length > 0 && (
                        <section className="mb-10 rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-5 shadow-sm">
                            <div className="mb-4 flex items-center justify-between gap-3">
                                <div>
                                    <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900">
                                        <i className="ri-mail-open-line text-amber-500"></i>
                                        Undangan Proyek Baru
                                    </h2>
                                    <p className="mt-1 text-sm text-slate-600">
                                        Ada proyek yang menunggu respons dari
                                        Anda.
                                    </p>
                                </div>
                                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                                    {invitations.length} pending
                                </span>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                {invitations.map((invitation) => (
                                    <article
                                        key={invitation.id}
                                        className="group rounded-2xl border border-amber-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <span className="inline-flex rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                                                Pending Invitation
                                            </span>
                                            <i className="ri-inbox-archive-line text-lg text-amber-400"></i>
                                        </div>
                                        <h3 className="mt-3 truncate text-lg font-bold text-slate-900">
                                            {invitation.name}
                                        </h3>
                                        <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">
                                            {invitation.description ||
                                                "Tidak ada deskripsi."}
                                        </p>
                                        <div className="mt-4 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-500">
                                            Diundang oleh{" "}
                                            <span className="font-semibold text-slate-700">
                                                {invitation.owner?.name ||
                                                    "Sistem"}
                                            </span>
                                        </div>

                                        <div className="mt-4 flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
                                            <button
                                                onClick={() =>
                                                    handleReject(invitation.id)
                                                }
                                                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
                                            >
                                                Tolak
                                            </button>
                                            <button
                                                onClick={() =>
                                                    handleAccept(invitation.id)
                                                }
                                                className="rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800"
                                            >
                                                Terima & Gabung
                                            </button>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        </section>
                    )}

                    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">
                                    Proyek Saya
                                </h2>
                                <p className="mt-1 text-sm text-slate-600">
                                    Pilih proyek untuk melihat board tugas dan
                                    detail kerja.
                                </p>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-slate-500">
                                <span className="rounded-full bg-slate-100 px-3 py-1">
                                    Sort by{" "}
                                    <i className="ri-sort-asc text-xs"></i>
                                </span>
                                <span className="rounded-full bg-slate-100 px-3 py-1">
                                    Live workspace{" "}
                                    <span className="ri-radio-button-line text-xs text-lime-500 align-middle pl-1 pr-1 "></span>
                                </span>
                            </div>
                        </div>

                        {projects.length === 0 ? (
                            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-14 text-center">
                                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm">
                                    <i className="ri-kanban-view text-2xl text-slate-400"></i>
                                </div>
                                <h3 className="text-lg font-semibold text-slate-900">
                                    Belum ada proyek
                                </h3>
                                <p className="mt-2 max-w-md text-sm text-slate-600">
                                    Buat proyek pertama untuk mulai menyusun
                                    kolom, tugas, dan anggota tim.
                                </p>
                                <button
                                    type="button"
                                    onClick={addNewProject}
                                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#1772A7] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#125d89]"
                                >
                                    <i className="ri-add-line"></i>
                                    Buat Proyek
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                                {projects.map((project) => (
                                    <ProjectCard
                                        key={project.id}
                                        project={project}
                                        onOptionsClick={openProjectOptions}
                                    />
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </div>

            {/* MODAL UTAMA: PILIHAN AKSI */}
            {showOptionModal && selectedProject && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
                    onClick={closeProjectOptions}
                >
                    <div
                        className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="mb-5">
                            <h3 className="text-xl font-bold text-slate-900">
                                {selectedProject.name}
                            </h3>
                            <p className="mt-1 text-sm text-slate-500">
                                Pilih aksi untuk project ini.
                            </p>
                        </div>

                        <div className="space-y-2">
                            <Link
                                href={route(
                                    "projects.show",
                                    selectedProject.id,
                                )}
                                className="flex items-center gap-3 rounded-xl px-4 py-3 transition hover:bg-slate-100"
                            >
                                <i className="ri-eye-line text-lg"></i>
                                <span>Buka Project</span>
                            </Link>

                            {/* 🌟 PERBAIKAN: Pasang fungsi handleEditClick */}
                            <button
                                onClick={handleEditClick}
                                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 transition hover:bg-slate-100 text-left"
                            >
                                <i className="ri-edit-line text-lg"></i>
                                <span>Edit Project</span>
                            </button>

                            <button
                                onClick={() => {
                                    if (
                                        confirm(
                                            `Hapus project "${selectedProject.name}"?`,
                                        )
                                    ) {
                                        router.delete(
                                            route(
                                                "projects.destroy",
                                                selectedProject.id,
                                            ),
                                        );
                                    }
                                }}
                                className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-red-600 transition hover:bg-red-50 text-left"
                            >
                                <i className="ri-delete-bin-line text-lg"></i>
                                <span>Hapus Project</span>
                            </button>
                        </div>

                        <button
                            onClick={closeProjectOptions}
                            className="mt-5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium transition hover:bg-slate-50"
                        >
                            Tutup
                        </button>
                    </div>
                </div>
            )}

            {/* 🌟 MODAL BARU: FORMULIR EDIT PROJECT INLINE */}
            {isEditingProject && selectedProject && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
                    onClick={() => setIsEditingProject(false)}
                >
                    <div
                        className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="mb-4">
                            <h3 className="text-xl font-bold text-slate-900">
                                Edit Project
                            </h3>
                            <p className="mt-1 text-xs text-slate-500">
                                Perbarui nama dan deskripsi ringkas ruang kerja
                                proyek Anda.
                            </p>
                        </div>

                        <form
                            onSubmit={handleUpdateProject}
                            className="space-y-4"
                        >
                            <div>
                                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                                    Nama Project
                                </label>
                                <input
                                    type="text"
                                    required
                                    className="w-full rounded-xl border-slate-200 text-sm focus:border-[#1772A7] focus:ring-[#1772A7]"
                                    value={editForm.data.name}
                                    onChange={(e) =>
                                        editForm.setData("name", e.target.value)
                                    }
                                />
                                {editForm.errors.name && (
                                    <p className="text-xs text-red-500 mt-1">
                                        {editForm.errors.name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                                    Deskripsi
                                </label>
                                <textarea
                                    rows="3"
                                    className="w-full rounded-xl border-slate-200 text-sm focus:border-[#1772A7] focus:ring-[#1772A7]"
                                    value={editForm.data.description}
                                    onChange={(e) =>
                                        editForm.setData(
                                            "description",
                                            e.target.value,
                                        )
                                    }
                                    placeholder="Tulis deskripsi opsional proyek di sini..."
                                />
                                {editForm.errors.description && (
                                    <p className="text-xs text-red-500 mt-1">
                                        {editForm.errors.description}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                                    Deadline
                                </label>
                                <input
                                    type="date"
                                    className="w-full rounded-xl border-slate-200 text-sm focus:border-[#1772A7] focus:ring-[#1772A7]"
                                    value={editForm.data.deadline}
                                    onChange={(e) =>
                                        editForm.setData(
                                            "deadline",
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                                    Status Proyek
                                </label>
                                <select
                                    required
                                    className="w-full rounded-xl border-slate-200 text-sm focus:border-[#1772A7] focus:ring-[#1772A7]"
                                    value={editForm.data.status}
                                    onChange={(e) =>
                                        editForm.setData(
                                            "status",
                                            e.target.value,
                                        )
                                    }
                                >
                                    {/* Opsi pilihan status proyek */}
                                    <option value="ongoing">Ongoing</option>
                                    <option value="pending">Pending</option>
                                </select>
                                {editForm.errors.status && (
                                    <p className="text-xs text-red-500 mt-1">
                                        {editForm.errors.status}
                                    </p>
                                )}
                            </div>

                            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                                <button
                                    type="button"
                                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
                                    onClick={() => setIsEditingProject(false)}
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={editForm.processing}
                                    className="rounded-xl bg-[#1772A7] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#125d89] transition disabled:opacity-50"
                                >
                                    {editForm.processing
                                        ? "Menyimpan..."
                                        : "Simpan Perubahan"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
