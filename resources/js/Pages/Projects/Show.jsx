import React, { useState, useEffect } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, router, useForm } from "@inertiajs/react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import BreadCrumb from "../../Components/BreadCrumb";
import DropdownRadix from "../../Components/DropdownRadix";
import ButtonBackShow from "../../Components/ButtonBackShow";
import dayjs from "dayjs";
export default function Show({ project, users = [] }) {
    // State untuk kontrol apakah form tambah kolom sedang terbuka
    const [isCreatingColumn, setIsCreatingColumn] = useState(false);

    // Form Helper khusus membuat kolom
    const columnForm = useForm({
        title: "",
    });

    // State lokal untuk melacak daftar kolom
    const [columns, setColumns] = useState(project.columns || []);

    // State lokal untuk melacak kolom yang sedang membuka form tambah tugas
    const [activeColumnForm, setActiveColumnForm] = useState(null);

    // Form helper bawaan Inertia untuk handle data input
    const { data, setData, post, reset, processing } = useForm({
        user_id: "",
        title: "",
        description: "",
        column_id: "",
        label: "",
        label_color: "",
        priority: "",
    });

    // State lokal untuk melacak tugas yang sedang diedit
    const [editingTask, setEditingTask] = useState(null);

    const [isInvitingMember, setIsInvitingMember] = useState(false);

    const inviteForm = useForm({
        user_id: "",
    });

    const handleInviteMember = (e) => {
        e.preventDefault();
        inviteForm.post(route("members.store", project.id), {
            preserveScroll: true,
            onSuccess: () => {
                inviteForm.reset();
                setIsInvitingMember(false);
            },
        });
    };

    useEffect(() => {
        if (project?.columns) {
            setColumns(project.columns || []);
        }
    }, [project.columns]);

    const handleCreateColumn = (e) => {
        e.preventDefault();
        columnForm.post(route("columns.store", project.id), {
            preserveScroll: true,
            onSuccess: () => {
                columnForm.reset();
                setIsCreatingColumn(false);
            },
        });
    };

    // Fungsi untuk mengirim data form ke Laravel
    const handleCreateTask = (e, columnId) => {
        e.preventDefault();

        post(route("tasks.store"), {
            data: { ...data, column_id: columnId },
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setActiveColumnForm(null);
            },
        });
    };

    // Fungsi untuk menghapus tugas
    const handleDeleteTask = (taskId) => {
        if (confirm("Apakah Anda yakin ingin menghapus tugas ini?")) {
            router.delete(route("tasks.destroy", taskId), {
                preserveScroll: true,
            });
        }
    };

    // Form helper terpisah untuk proses tugas
    const editForm = useForm({
        title: "",
        description: "",
        label: "",
        label_color: "",
        user_id: "",
        priority: "",
    });

    // Efek untuk mengisi form edit secara otomatis ketika tugas di-klik
    useEffect(() => {
        if (editingTask) {
            editForm.setData("title", editingTask.title || "");
            editForm.setData("description", editingTask.description || "");
            editForm.setData("label", editingTask.label || "");
            editForm.setData("label_color", editingTask.label_color || "");
            editForm.setData("user_id", editingTask.user_id || "");
            editForm.setData("priority", editingTask.priority || "");

            // ambil ID user pertama dari relasi N-N assignees jika ada
            if (editingTask.assignees && editingTask.assignees.length > 0) {
                editForm.setData("user_id", editingTask.assignees[0].id || "");
            } else {
                editForm.setData("user_id", "");
            }
        }
    }, [editingTask]);

    // Fungsi untuk memperbarui tugas
    const handleUpdateTask = (e) => {
        e.preventDefault();
        editForm.put(route("tasks.update", editingTask.id), {
            preserveScroll: true,
            onSuccess: () => {
                setEditingTask(null); //close modal
            },
        });
    };

    const onDragEnd = (result) => {
        const { destination, source } = result;

        if (!destination) return;

        if (
            destination.droppableId === source.droppableId &&
            destination.index === source.index
        ) {
            return;
        }

        const sourceColumn = columns.find(
            (col) => col.id.toString() === source.droppableId,
        );
        const textColumn = columns.find(
            (col) => col.id.toString() === destination.droppableId,
        );

        let updateColumns = [...columns];

        // if card moved to the same column
        if (sourceColumn === textColumn) {
            const newTasks = Array.from(sourceColumn.tasks);
            const [reorderedTask] = newTasks.splice(source.index, 1);
            newTasks.splice(destination.index, 0, reorderedTask);

            const updateTasks = newTasks.map((task, index) => ({
                ...task,
                position: index,
            }));

            const newColumn = {
                ...sourceColumn,
                tasks: updateTasks,
            };

            // Update column
            updateColumns = columns.map((col) =>
                col.id === newColumn.id ? newColumn : col,
            );

            setColumns(updateColumns);

            // Persist posisi tugas di backend
            const payload = {
                columns: updateColumns.map((column) => ({
                    id: column.id,
                    tasks: (column.tasks || []).map((task, idx) => ({
                        id: task.id,
                        position: idx,
                    })),
                })),
            };
            router.patch(route("tasks.reorder"), payload, {
                preserveScroll: true,
                onSuccess: () => console.log("Tasks reordered successfully"),
                onError: () => console.error("Failed to reorder tasks"),
            });
        } else {
            const sourceTasks = Array.from(sourceColumn.tasks);

            const [movedTask] = sourceTasks.splice(source.index, 1);

            const updateMovedTask = {
                ...movedTask,
                column_id: textColumn.id,
            };

            const destTasks = Array.from(textColumn.tasks);
            destTasks.splice(destination.index, 0, updateMovedTask);

            const updateSourceTasks = sourceTasks.map((task, index) => ({
                ...task,
                position: index,
            }));

            const updateDestTasks = destTasks.map((task, index) => ({
                ...task,
                position: index,
            }));

            const updateSourceColumn = {
                ...sourceColumn,
                tasks: updateSourceTasks,
            };

            const updateDestColumn = {
                ...textColumn,
                tasks: updateDestTasks,
            };

            updateColumns = columns.map((col) => {
                if (col.id === updateSourceColumn.id) return updateSourceColumn;
                if (col.id === updateDestColumn.id) return updateDestColumn;
                return col;
            });

            setColumns(updateColumns);

            // Memperbarui urutan tugas

            const payload = {
                columns: updateColumns.map((column) => ({
                    id: column.id,
                    tasks: (column.tasks || []).map((task, idx) => ({
                        id: task.id,
                        position: idx,
                    })),
                })),
            };

            router.patch(route("tasks.reorder"), payload, {
                preserveScroll: true,
                onSuccess: () => console.log("Tasks reordered successfully"),
                onError: () => console.error("Failed to reorder tasks"),
            });
        }
    };

    // Fungsi Initials untuk menampilkan awalan nama
    const getInitials = (name) => {
        if (!name) return "";

        const parts = name.trim().split(/\s+/);

        if (parts.length === 1) {
            return parts[0].slice(0, 2).toUpperCase();
        }

        return parts
            .slice(0, 2)
            .map((part) => part[0].toUpperCase())
            .join("");
    };

    // Warna kolom task
    const TASK_COLOR = {
        "To Do": "bg-[#DD9C24]  ",
        "In Progress": "bg-[#192EE9]",
        Done: "bg-[#E021D0]  ",
    };

    // Fungsi untuk membuat label
    const LABEL_OPTIONS = [
        {
            name: "Not Started",
            bg: "bg-[#d3eefc] text-[#0d85a0] ",
        },
        {
            name: "Complete",
            bg: "bg-[#d7fccf] text-[#22a009] ",
        },
        {
            name: "On Track",
            bg: "bg-[#f7b5b5] text-[#a90808] ",
        },
        {
            name: "Research",
            bg: "bg-[#f7e7ba] text-[#c78d04] ",
        },
    ];

    // Fungsi warna priority
    const PRIORITY_OPTIONS = {
        high: {
            bg: "#f7b5b5",
            text: "#a90808",
            border: "#a90808",
        },
        medium: {
            bg: "#fffccb",
            text: "#ddb214",
            border: "#ddb214",
        },
        low: {
            bg: "#e9ebf8",
            text: "#868992",
            border: "#868992",
        },
    };

    return (
        <AuthenticatedLayout
        // Header (judul halaman project)
        >
            <Head title={`Project - ${project.name}`} />

            {/* BreadCrumb */}
            <div>
                <BreadCrumb
                    items={[
                        {
                            label: "Dashboard",
                            href: route("dashboard"),
                        },
                        {
                            label: "Project",
                            href: route("projects.index"),
                        },
                        {
                            label: project.name,
                        },
                    ]}
                />
            </div>

            <div className="py-12">
                <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 ">
                    <div className="mb-6 flex items-center gap-4 md:justify-between md:gap-0">
                        <ButtonBackShow />
                    </div>
                    <section className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
                        {/* Left Content */}
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">
                                Tasks
                            </h1>

                            <p className="mt-1 text-sm text-gray-600">
                                {project.description}
                            </p>
                        </div>

                        {/* Right Content */}
                        <div className="flex items-center gap-4">
                            {/* Member Avatars */}
                            <div className="flex items-center -space-x-3">
                                {project.members
                                    ?.filter(
                                        (member) =>
                                            member.pivot?.status === "accepted",
                                    )
                                    .slice(0, 3)
                                    .map((member) =>
                                        member.avatar ? (
                                            <img
                                                key={member.id}
                                                src={member.avatar}
                                                alt={member.name}
                                                title={member.name}
                                                className="h-10 w-10 rounded-full border-2 border-white object-cover shadow-sm"
                                            />
                                        ) : (
                                            <div
                                                key={member.id}
                                                title={member.name}
                                                className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-indigo-500 text-sm font-semibold text-white shadow-sm"
                                            >
                                                {getInitials(member.name)}
                                            </div>
                                        ),
                                    )}

                                {/* Extra Members Count */}
                                {project.members?.length > 3 && (
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-gray-200 text-xs font-semibold text-gray-700 shadow-sm">
                                        +{project.members.length - 3}
                                    </div>
                                )}
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setIsInvitingMember(true)}
                                    className="flex items-center gap-2 rounded-lg bg-[#1772A7] px-3 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-[#125d89]"
                                >
                                    <i className="ri-user-add-line"></i>
                                    Invite Member
                                </button>

                                <button className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-100">
                                    <i className="ri-share-line"></i>
                                    Share
                                </button>
                            </div>
                        </div>
                    </section>

                    {/* Container Papan Kanban */}
                    <DragDropContext onDragEnd={onDragEnd}>
                        {/* <div className="w-full pb-2"> */}
                        <div
                            className={`${columns?.length > 3 ? "overflow-x-auto" : "overflow-visible"}`}
                        >
                            <div className="flex items-start gap-4 min-w-max p-4">
                                {columns?.map((column) => (
                                    <div
                                        key={column.id}
                                        className="w-[320px] min-w-[320px] max-w-[320px] flex-shrink-0 rounded-xl border border-gray-200 bg-[#e4e8ec] p-4 shadow-sm"
                                    >
                                        <div className="flex justify-between items-center mb-4">
                                            <div className="flex items-center gap-2 mb-3">
                                                {/* Warna Kolom */}
                                                <div
                                                    className={`w-3 h-3 rounded-full ${TASK_COLOR[column.title] || "bg-gray-400"}  `}
                                                ></div>

                                                <div className="flex gap-2 justify-between items-center">
                                                    <h3 className="font-normal text-gray-700">
                                                        {column.title}
                                                    </h3>

                                                    {/* Jumlah Kartu Tugas */}
                                                    <span className=" bg-[#234edd] w-4  h-4 flex justify-center items-center text-white rounded-full text-xs">
                                                        {column.tasks?.length}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Utility */}
                                            <div className="flex items-center gap-2">
                                                <DropdownRadix />
                                            </div>
                                        </div>

                                        {/* Tempat Kartu Tugas (Task) */}
                                        <Droppable
                                            droppableId={column.id.toString()}
                                        >
                                            {(provided) => (
                                                <div
                                                    ref={provided.innerRef}
                                                    {...provided.droppableProps}
                                                    className="space-y-2 min-h-[150px] max-h-[70vh] overflow-y-auto pr-1"
                                                >
                                                    {column.tasks?.map(
                                                        (task, index) => {
                                                            const priorityStyle =
                                                                PRIORITY_OPTIONS[
                                                                    task
                                                                        .priority
                                                                ] ||
                                                                PRIORITY_OPTIONS.low;

                                                            return (
                                                                <Draggable
                                                                    key={
                                                                        task.id
                                                                    }
                                                                    draggableId={task.id.toString()}
                                                                    index={
                                                                        index
                                                                    }
                                                                >
                                                                    {(
                                                                        provided,
                                                                    ) => (
                                                                        <div
                                                                            ref={
                                                                                provided.innerRef
                                                                            }
                                                                            {...provided.draggableProps}
                                                                            {...provided.dragHandleProps}
                                                                            style={
                                                                                provided
                                                                                    .draggableProps
                                                                                    .style
                                                                            }
                                                                            onClick={(
                                                                                e,
                                                                            ) => {
                                                                                if (
                                                                                    e.target.closest(
                                                                                        "button",
                                                                                    )
                                                                                )
                                                                                    return;
                                                                                setEditingTask(
                                                                                    task,
                                                                                );
                                                                            }}
                                                                            className="rounded-lg group relative w-full border border-gray-300 bg-[#f5f7f8] p-4  shadow-sm "
                                                                        >
                                                                            {/* Button hapus - trigger saat kartu di-hover */}
                                                                            <button
                                                                                onClick={() =>
                                                                                    handleDeleteTask(
                                                                                        task.id,
                                                                                    )
                                                                                }
                                                                                className="absolute z-10 right-2 top-2 duration-150 ease-in-out hidden text-gray-400 hover:text-red-500 group-hover:block transition"
                                                                                title="Hapus Tugas"
                                                                            >
                                                                                <i className="ri-close-line"></i>
                                                                            </button>

                                                                            {task.label && (
                                                                                <span
                                                                                    className={`inline-block text-[10px] font-normal px-2 py-0.5 rounded mb-1.5 ${task.label_color}`}
                                                                                >
                                                                                    {
                                                                                        task.label
                                                                                    }
                                                                                </span>
                                                                            )}

                                                                            <h4 className="font-semibold text-gray-800 truncate">
                                                                                {
                                                                                    task.title
                                                                                }
                                                                            </h4>
                                                                            <p className="text-sm text-gray-500 mt-1 truncate">
                                                                                {
                                                                                    task.description
                                                                                }
                                                                            </p>
                                                                            {/* Cek apakah assignees ada dan memiliki minimal 1 user di dalamnya */}
                                                                            {task.assignees &&
                                                                                task
                                                                                    .assignees
                                                                                    .length >
                                                                                    0 && (
                                                                                    <div className="flex items-center justify-between gap-2 text-sm text-gray-500 mt-3">
                                                                                        <p className="text-sm text-gray-500 mr-2">
                                                                                            Assignees:
                                                                                        </p>
                                                                                        <div className="flex -space-x-2 overflow-hidden">
                                                                                            {/* Mengambil penanggung jawab pertama */}
                                                                                            {(() => {
                                                                                                const mainUser =
                                                                                                    task
                                                                                                        .assignees[0];
                                                                                                return (
                                                                                                    <div
                                                                                                        className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500 text-[10px] font-bold text-white uppercase shadow-sm"
                                                                                                        title={`Ditugaskan ke : ${mainUser.name}`}
                                                                                                    >
                                                                                                        {getInitials(
                                                                                                            task
                                                                                                                .assignees[0]
                                                                                                                .name,
                                                                                                        )}
                                                                                                    </div>
                                                                                                );
                                                                                            })()}
                                                                                        </div>
                                                                                    </div>
                                                                                )}
                                                                            <div className="flex items-center justify-between mt-4">
                                                                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                                                                    <i className="ri-flag-line"></i>
                                                                                    <p className="text-sm text-gray-500">
                                                                                        {dayjs(
                                                                                            task.created_at,
                                                                                        ).format(
                                                                                            "DD MMMM YYYY",
                                                                                        )}
                                                                                    </p>
                                                                                </div>
                                                                                {/* Priority */}
                                                                                <div
                                                                                    className="px-2 py-1 rounded-full border text-xs font-medium mr-2"
                                                                                    style={{
                                                                                        backgroundColor:
                                                                                            priorityStyle.bg,
                                                                                        color: priorityStyle.text,
                                                                                        borderColor:
                                                                                            priorityStyle.border,
                                                                                    }}
                                                                                >
                                                                                    <span className="capitalize">
                                                                                        {
                                                                                            task.priority
                                                                                        }
                                                                                    </span>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                </Draggable>
                                                            );
                                                        },
                                                    )}

                                                    {provided.placeholder}

                                                    <div className="pt-2">
                                                        {activeColumnForm ===
                                                        column.id ? (
                                                            // Tampilkan form input jika kolom ini sedang aktif di-klik
                                                            <form
                                                                onSubmit={(e) =>
                                                                    handleCreateTask(
                                                                        e,
                                                                        column.id,
                                                                    )
                                                                }
                                                            >
                                                                <input
                                                                    type="text"
                                                                    placeholder="Judul Tugas..."
                                                                    required
                                                                    className="w-full text-sm rounded border-gray-300 text-gray-700 focus:ring-indigo-500"
                                                                    onChange={(
                                                                        e,
                                                                    ) => {
                                                                        setData(
                                                                            {
                                                                                ...data,
                                                                                title: e
                                                                                    .target
                                                                                    .value,
                                                                                column_id:
                                                                                    column.id,
                                                                            },
                                                                        );
                                                                    }}
                                                                    value={
                                                                        activeColumnForm ===
                                                                        column.id
                                                                            ? data.title
                                                                            : ""
                                                                    }
                                                                />
                                                                <textarea
                                                                    placeholder="Deskripsi Singkat"
                                                                    rows="2"
                                                                    className="w-full text-xs rounded border-gray-300 dark:border-gray-700  text-gray-500 focus:ring-indigo-500"
                                                                    onChange={(
                                                                        e,
                                                                    ) =>
                                                                        setData(
                                                                            "description",
                                                                            e
                                                                                .target
                                                                                .value,
                                                                        )
                                                                    }
                                                                    value={
                                                                        activeColumnForm ===
                                                                        column.id
                                                                            ? data.description
                                                                            : ""
                                                                    }
                                                                />
                                                                <select
                                                                    className="w-full text-xs rounded border-gray-300 dark:border-gray-700 text-gray-500 focus:ring-indigo-500 py-1"
                                                                    value={
                                                                        data.user_id
                                                                    }
                                                                    onChange={(
                                                                        e,
                                                                    ) =>
                                                                        setData(
                                                                            "user_id",
                                                                            e
                                                                                .target
                                                                                .value,
                                                                        )
                                                                    }
                                                                >
                                                                    <option value="">
                                                                        --
                                                                        Choose
                                                                        User --
                                                                    </option>
                                                                    {project.members?.map(
                                                                        (
                                                                            user,
                                                                        ) => (
                                                                            <option
                                                                                key={
                                                                                    user.id
                                                                                }
                                                                                value={
                                                                                    user.id
                                                                                }
                                                                            >
                                                                                {
                                                                                    user.name
                                                                                }
                                                                            </option>
                                                                        ),
                                                                    )}
                                                                </select>
                                                                {/* Label Options */}
                                                                <div className="flex flex-wrap gap-1 pt-1">
                                                                    {LABEL_OPTIONS.map(
                                                                        (
                                                                            opt,
                                                                        ) => (
                                                                            <button
                                                                                key={
                                                                                    opt.name
                                                                                }
                                                                                type="button"
                                                                                onClick={() => {
                                                                                    // toggle select jika di-klik ulang
                                                                                    if (
                                                                                        data.label ===
                                                                                        opt.name
                                                                                    ) {
                                                                                        setData(
                                                                                            {
                                                                                                ...data,
                                                                                                label: "",
                                                                                                label_color:
                                                                                                    "",
                                                                                            },
                                                                                        );
                                                                                    } else {
                                                                                        setData(
                                                                                            {
                                                                                                ...data,
                                                                                                label: opt.name,
                                                                                                label_color:
                                                                                                    opt.bg,
                                                                                            },
                                                                                        );
                                                                                    }
                                                                                }}
                                                                                className={
                                                                                    data.label ===
                                                                                    opt.name
                                                                                        ? `border-indigo-500 text-white px-2 py-1 rounded text-[12px] bg-[#1772A7] ring-indigo-500`
                                                                                        : `border-transparent bg-gray-100 rounded hover:bg-[#1772A7] text-[12px] px-2 py-1 hover:text-white focus:bg-[#1772A7] focus:text-white `
                                                                                }
                                                                            >
                                                                                {
                                                                                    opt.name
                                                                                }
                                                                            </button>
                                                                        ),
                                                                    )}
                                                                </div>

                                                                {/* Priority */}
                                                                <div>
                                                                    <label className="block text-sm font-medium text-gray-900 mb-1">
                                                                        Priority
                                                                    </label>
                                                                    <select
                                                                        name="priority"
                                                                        id="priority"
                                                                        value={
                                                                            data.priority
                                                                        }
                                                                        onChange={(
                                                                            e,
                                                                        ) =>
                                                                            setData(
                                                                                "priority",
                                                                                e
                                                                                    .target
                                                                                    .value,
                                                                            )
                                                                        }
                                                                    >
                                                                        <option
                                                                            value=""
                                                                            disabled
                                                                        >
                                                                            Pilih
                                                                            Priority
                                                                        </option>
                                                                        <option value="low">
                                                                            Low
                                                                        </option>
                                                                        <option value="medium">
                                                                            Medium
                                                                        </option>
                                                                        <option value="high">
                                                                            High
                                                                        </option>
                                                                    </select>
                                                                </div>

                                                                {/* Button */}
                                                                <div className="flex justify-end gap-2 mt-2 ">
                                                                    <button
                                                                        type="button"
                                                                        className="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 px-3 py-2 rounded font-medium "
                                                                        onClick={() => {
                                                                            setActiveColumnForm(
                                                                                null,
                                                                            );
                                                                            reset();
                                                                        }}
                                                                    >
                                                                        Batal
                                                                    </button>
                                                                    <button
                                                                        type="submit"
                                                                        disabled={
                                                                            processing
                                                                        }
                                                                        className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded font-medium disabled:opacity-50"
                                                                    >
                                                                        Simpan
                                                                    </button>
                                                                </div>
                                                            </form>
                                                        ) : (
                                                            <button
                                                                onClick={() => {
                                                                    reset();
                                                                    setActiveColumnForm(
                                                                        column.id,
                                                                    );
                                                                }}
                                                                className="w-full text-left text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 py-1.5 px-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition"
                                                            >
                                                                <i className="ri-add-line mr-2"></i>
                                                                Add Task
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </Droppable>
                                    </div>
                                ))}
                                {/* --- FORM TAMBAH KOLOM BARU DI UJUNG KANAN --- */}
                                <div className="w-80">
                                    {isCreatingColumn ? (
                                        <form
                                            onSubmit={handleCreateColumn}
                                            className="rounded-lg bg-gray-100 p-4 border border-gray-200 shadow-sm space-y-3"
                                        >
                                            <input
                                                type="text"
                                                placeholder="Name Column..."
                                                required
                                                autoFocus
                                                className="w-full text-sm rounded border-gray-300 focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                                                value={columnForm.data.title}
                                                onChange={(e) =>
                                                    columnForm.setData(
                                                        "title",
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    type="button"
                                                    className="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400"
                                                    onClick={() => {
                                                        setIsCreatingColumn(
                                                            false,
                                                        );
                                                        columnForm.reset();
                                                    }}
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    type="submit"
                                                    disabled={
                                                        columnForm.processing
                                                    }
                                                    className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded font-medium disabled:opacity-50"
                                                >
                                                    Add
                                                </button>
                                            </div>
                                        </form>
                                    ) : (
                                        <button
                                            onClick={() =>
                                                setIsCreatingColumn(true)
                                            }
                                            className="w-auto flex items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-700 p-4 text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200 hover:border-gray-400 dark:hover:border-gray-600 transition bg-transparent"
                                        >
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                strokeWidth={1.5}
                                                stroke="currentColor"
                                                className="w-5 h-5"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    d="M12 4.5v15m7.5-7.5h-15"
                                                />
                                            </svg>
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </DragDropContext>
                </div>
            </div>
            {/* Modal Edit Task */}
            {editingTask && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4 animate-fade-in"
                    onClick={() => setEditingTask(null)}
                >
                    <div
                        className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl "
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 className="mb-4 text-lg font-bold text-gray-900 ">
                            Edit Tugas
                        </h3>
                        <form onSubmit={handleUpdateTask} className="space-y-4">
                            <div>
                                <label className="block text-sm border-gray-300 dark:bg-700 text-gray-900 mb-1">
                                    Judul Tugas
                                </label>
                                <input
                                    type="text"
                                    required
                                    className="w-full rounded border-gray-300 text-gray-900 focus:ring-indigo-500"
                                    value={editForm.data.title}
                                    onChange={(e) =>
                                        editForm.setData(
                                            "title",
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>
                            <div>
                                <label className="block text-sm border-gray-300 text-gray-900 mb-1">
                                    Deskripsi Tugas
                                </label>
                                <textarea
                                    rows="2"
                                    className="w-full rounded border-gray-300 text-gray-900 focus:ring-indigo-500"
                                    value={editForm.data.description}
                                    onChange={(e) =>
                                        editForm.setData(
                                            "description",
                                            e.target.value,
                                        )
                                    }
                                />
                                <div>
                                    <label className="w-full rounded border-gray-300 text-gray-900 mb-1">
                                        Penanggung Jawab
                                    </label>
                                    <select
                                        value={editForm.data.user_id}
                                        onChange={(e) =>
                                            editForm.setData(
                                                "user_id",
                                                e.target.value,
                                            )
                                        }
                                        className="w-full rounded border-gray-300 text-gray-900 focus:ring-indigo-500"
                                    >
                                        <option value="">
                                            Belum Ditugaskan
                                        </option>
                                        {project.members?.map((user) => (
                                            <option
                                                key={user.id}
                                                value={user.id}
                                            >
                                                {user.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Priority */}
                            <div>
                                <label className="block text-sm font-medium text-gray-900 mb-1">
                                    Prioritas
                                </label>

                                <select
                                    value={editForm.data.priority}
                                    onChange={(e) =>
                                        editForm.setData(
                                            "priority",
                                            e.target.value,
                                        )
                                    }
                                    className="w-full rounded border-gray-300 text-gray-900 focus:ring-indigo-500"
                                >
                                    {Object.keys(PRIORITY_OPTIONS).map(
                                        (priority) => (
                                            <option
                                                key={priority}
                                                value={priority}
                                            >
                                                {priority
                                                    .charAt(0)
                                                    .toUpperCase() +
                                                    priority.slice(1)}
                                            </option>
                                        ),
                                    )}
                                </select>
                            </div>

                            {/* Label option */}
                            <div>
                                <label className="block text-sm font-medium text-gray-900 mb-1">
                                    Label Kategori
                                </label>
                                <div className="flex flex-wrap gap-1.5">
                                    {LABEL_OPTIONS.map((opt) => (
                                        <button
                                            key={opt.name}
                                            type="button"
                                            onClick={() => {
                                                // toggle select jika di-klik ulang
                                                if (
                                                    editForm.data.label ==
                                                    opt.name
                                                ) {
                                                    editForm.setData(
                                                        "label",
                                                        "",
                                                    );
                                                    editForm.setData(
                                                        "label_color",
                                                        "",
                                                    );
                                                } else {
                                                    editForm.setData(
                                                        "label",
                                                        opt.name,
                                                    );
                                                    editForm.setData(
                                                        "label_color",
                                                        opt.bg,
                                                    );
                                                }
                                            }}
                                            className={
                                                editForm.data.label === opt.name
                                                    ? `border-indigo-600  bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-md transition duration-150 ease-in-out text-xs hover:bg-indigo-200 `
                                                    : `border-transparent  bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md text-xs  transition duration-150 ease-in-out hover:bg-gray-200 `
                                            }
                                        >
                                            {opt.name}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div></div>

                            <div className="flex justify-end gap-2 pt-1">
                                <button
                                    type="button"
                                    className="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400"
                                    onClick={() => setEditingTask(null)}
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={editForm.processing}
                                    className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded font-medium disabled:opacity-50"
                                >
                                    Simpan
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {isInvitingMember && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4"
                    onClick={() => setIsInvitingMember(false)}
                >
                    <div
                        className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 className="mb-2 text-lg font-bold text-gray-900">
                            Undang Anggota Tim
                        </h3>
                        <p className="text-xs text-gray-500 mb-4">
                            Pilih salah satu dari daftar teman Anda untuk
                            dikirimkan undangan bergabung ke dalam proyek "
                            {project.name}".
                        </p>

                        <form
                            onSubmit={handleInviteMember}
                            className="space-y-4"
                        >
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Pilih Teman
                                </label>
                                <select
                                    required
                                    className="w-full rounded border-gray-300 text-gray-900 focus:ring-indigo-500 text-sm"
                                    value={inviteForm.data.user_id}
                                    onChange={(e) =>
                                        inviteForm.setData(
                                            "user_id",
                                            e.target.value,
                                        )
                                    }
                                >
                                    <option value="">
                                        -- Pilih Teman Anda --
                                    </option>
                                    {users.map((user) => (
                                        <option key={user.id} value={user.id}>
                                            {user.name} ({user.email})
                                        </option>
                                    ))}
                                </select>
                                {users.length === 0 && (
                                    <p className="text-[11px] text-amber-600 mt-1">
                                        * Semua teman Anda sudah diundang atau
                                        telah bergabung ke dalam proyek ini.
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    className="text-xs text-gray-500 hover:text-gray-700 px-3 py-2"
                                    onClick={() => {
                                        setIsInvitingMember(false);
                                        inviteForm.reset();
                                    }}
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={
                                        inviteForm.processing ||
                                        !inviteForm.data.user_id
                                    }
                                    className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded font-medium disabled:opacity-50"
                                >
                                    Kirim Undangan
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
