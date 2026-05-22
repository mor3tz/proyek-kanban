import React, { useState, useEffect } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, router, useForm } from "@inertiajs/react";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import BreadCrumb from "../../Components/BreadCrumb";
import DropdownRadix from "../../Components/DropdownRadix";
import dayjs from "dayjs";
export default function Show({ project, users = [] }) {
    // State lokal untuk melacak daftar kolom
    const [columns, setColumns] = useState(project.columns || []);

    // State lokal untuk melacak kolom yang sedang membuka form tambah tugas
    const [activeColumnForm, setActiveColumnForm] = useState(null);

    // Form helper bawaan Inertia untuk handle data input
    const { data, setData, post, reset, processing } = useForm({
        title: "",
        description: "",
        column_id: "",
        label: "",
        label_color: "",
        priority: "",
    });

    // State lokal untuk melacak tugas yang sedang diedit
    const [editingTask, setEditingTask] = useState(null);

    useEffect(() => {
        setColumns(project.columns || []);
    }, [project]);

    // Fungsi untuk mengirim data form ke Laravel
    const handleCreateTask = (e, columnId) => {
        e.preventDefault();

        setData("column_id", columnId);

        post(route("tasks.store"), {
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
    });

    // Efek untuk mengisi form edit secara otomatis ketika tugas di-klik
    useEffect(() => {
        if (editingTask) {
            editForm.setData({
                title: editingTask.title,
                description: editingTask.description || "",
                label: editingTask.label,
                label_color: editingTask.label_color || "",
                user_id: editingTask.user_id || "",
            });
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
        const destColumn = columns.find(
            (col) => col.id.toString() === destination.droppableId,
        );

        let updateColumns = [...columns];

        // if card moved to the same column
        if (sourceColumn === destColumn) {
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
            router.patch(
                route("tasks.reorder"),
                {
                    columns: updateColumns,
                },
                {
                    preserveScroll: true,
                },
            );
        } else {
            const sourceTasks = Array.from(sourceColumn.tasks);
            const [movedTask] = sourceTasks.splice(source.index, 1);

            const updateMovedTask = {
                ...movedTask,
                column_id: destColumn.id,
            };

            const destTasks = Array.from(destColumn.tasks);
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
                ...destColumn,
                tasks: updateDestTasks,
            };

            updateColumns = columns.map((col) => {
                if (col.id === updateSourceColumn.id) return updateSourceColumn;
                if (col.id === updateDestColumn.id) return updateDestColumn;
                return col;
            });

            setColumns(updateColumns);

            // Memperbarui urutan tugas
            router.patch(
                route("tasks.reorder"),
                {
                    columns: updateColumns,
                },
                {
                    preserveScroll: true,
                },
            );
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

    // Fungsi warna kolom task
    const TASK_COLOR = [
        {
            name: "To Do",
            bg: "bg-[#DD9C24]  ",
        },
        {
            name: "In Progress",
            bg: "bg-[#192EE9]",
        },
        {
            name: "Done",
            bg: "bg-[#E021D0]  ",
        },
    ];

    // Fungsi untuk membuat label
    const LABEL_OPTIONS = [
        {
            name: "Feature",
            bg: "bg-[#bdf3cb] text-[#04b109] ",
        },
        {
            name: "Bug",
            bg: "bg-[#d3c4e3] text-[#8f95d3] ",
        },
        {
            name: "High Priority",
            bg: "bg-[#f7b5b5] text-[#a90808] ",
        },
        {
            name: "Reasearch",
            bg: "bg-[#f7e7ba] text-[#c78d04] ",
        },
    ];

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
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <p className="mb-6 flex justify-center text-gray-600">
                        {project.description}
                    </p>

                    {/* Container Papan Kanban */}
                    <DragDropContext onDragEnd={onDragEnd}>
                        <div className="flex gap-4 overflow-x-auto p-4">
                            {columns?.map((column) => (
                                <div
                                    key={column.id}
                                    className="w-80 shrink-0 rounded-lg p-4 bg-[#e4e8ec] border border-gray-300"
                                >
                                    <div className="flex justify-between items-center mb-4">
                                        <div className="flex items-center gap-2 mb-3">
                                            {/* Warna Kolom */}
                                            {TASK_COLOR.map((color) => {
                                                if (
                                                    color.name === column.title
                                                ) {
                                                    return (
                                                        <div
                                                            key={color.name}
                                                            className={`h-2.5 w-2.5 ${color.bg} rounded-full shrink-0`}
                                                        ></div>
                                                    );
                                                }
                                            })}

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
                                                className="space-y-2 min-h-[150px] "
                                            >
                                                {column.tasks?.map(
                                                    (task, index) => (
                                                        <Draggable
                                                            key={task.id}
                                                            draggableId={task.id.toString()}
                                                            index={index}
                                                        >
                                                            {(provided) => (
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
                                                                        <i class="ri-close-line"></i>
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
                                                                    {task.user && (
                                                                        <div className="flex items-center justify-between gap-2 text-sm text-gray-500 mt-3">
                                                                            <p className="text-sm text-gray-500 mr-2">
                                                                                Asignees:
                                                                            </p>
                                                                            <div
                                                                                className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500 text-[10px] font-bold text-white uppercase shadow-sm"
                                                                                title={`Ditugaskan ke : ${task.user.name}`}
                                                                            >
                                                                                {getInitials(
                                                                                    task
                                                                                        .user
                                                                                        .name,
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                    <div className="flex items-center justify-between mt-4">
                                                                        <div className="flex items-center gap-2 text-sm text-gray-500">
                                                                            <i class="ri-flag-line"></i>
                                                                            <p className="text-sm text-gray-500">
                                                                                {/* task.created_at */}
                                                                                {dayjs(
                                                                                    task.created_at,
                                                                                ).format(
                                                                                    "DD MMMM YYYY",
                                                                                )}
                                                                            </p>
                                                                        </div>
                                                                        <div className="flex border border-gray-300 px-2 py-1 rounded-full items-center text-sm text-gray-500 mr-2">
                                                                            <p className="text-xs text-gray-500">
                                                                                {
                                                                                    task.priority
                                                                                }
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </Draggable>
                                                    ),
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
                                                                        (
                                                                            prev,
                                                                        ) => ({
                                                                            ...prev,
                                                                            title: e
                                                                                .target
                                                                                .value,
                                                                            column_id:
                                                                                column.id,
                                                                        }),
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
                                                                onChange={(e) =>
                                                                    setData(
                                                                        "description",
                                                                        e.target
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
                                                                onChange={(e) =>
                                                                    setData(
                                                                        "user_id",
                                                                        e.target
                                                                            .value,
                                                                    )
                                                                }
                                                            >
                                                                <option value="">
                                                                    -- Choose
                                                                    User --
                                                                </option>
                                                                {users.map(
                                                                    (user) => (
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
                                                                    (opt) => (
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
                                                                                        (
                                                                                            prev,
                                                                                        ) => ({
                                                                                            ...prev,
                                                                                            label: "",
                                                                                            label_color:
                                                                                                "",
                                                                                        }),
                                                                                    );
                                                                                } else {
                                                                                    setData(
                                                                                        (
                                                                                            prev,
                                                                                        ) => ({
                                                                                            ...prev,
                                                                                            label: opt.name,
                                                                                            label_color:
                                                                                                opt.bg,
                                                                                        }),
                                                                                    );
                                                                                }
                                                                            }}
                                                                            className={
                                                                                data.label ===
                                                                                opt.name
                                                                                    ? `border-indigo-600 ring-1 ring-indigo-500`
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
                                                                <label
                                                                    className="block text-sm font-medium text-gray-700"
                                                                    htmlFor="priority"
                                                                >
                                                                    Prioritas
                                                                </label>
                                                                <select
                                                                    id="priority"
                                                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                                                    value={
                                                                        data.priority
                                                                    }
                                                                    onChange={(
                                                                        e,
                                                                    ) =>
                                                                        setData(
                                                                            (
                                                                                prev,
                                                                            ) => ({
                                                                                ...prev,
                                                                                priority:
                                                                                    e
                                                                                        .target
                                                                                        .value,
                                                                            }),
                                                                        )
                                                                    }
                                                                >
                                                                    <option value=""></option>
                                                                    <option
                                                                        value
                                                                    >
                                                                        Low
                                                                    </option>
                                                                    <option
                                                                        value
                                                                    >
                                                                        Medium
                                                                    </option>
                                                                    <option
                                                                        value
                                                                    >
                                                                        High
                                                                    </option>
                                                                </select>
                                                            </div>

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
                                                            <i class="ri-add-line mr-2"></i>
                                                            Add Column
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </Droppable>
                                </div>
                            ))}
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
                        className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl dark:bg-gray-800"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 className="mb-4 text-lg font-bold text-gray-900 dark:text-white">
                            Edit Tugas
                        </h3>
                        <form onSubmit={handleUpdateTask} className="space-y-4">
                            <div>
                                <label className="block text-sm border-gray-300 dark:bg-700 dark:text-gray-300 mb-1">
                                    Judul Tugas
                                </label>
                                <input
                                    type="text"
                                    required
                                    className="w-full rounded border-gray-300 dark:bg-gray-700 dark:text-white focus:ring-indigo-500"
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
                                <label className="block text-sm border-gray-300 dark:bg-700 dark:text-gray-300 mb-1">
                                    Deskripsi Tugas
                                </label>
                                <textarea
                                    rows="2"
                                    className="w-full rounded border-gray-300 dark:bg-gray-700 dark:text-gray-white focus:ring-indigo-500"
                                    value={editForm.data.description}
                                    onChange={(e) =>
                                        editForm.setData(
                                            "description",
                                            e.target.value,
                                        )
                                    }
                                />
                                <div>
                                    <label className="w-full rounded border-gray-300 dark:bg-gray-700 dark:text-white mb-1">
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
                                        className="w-full rounded border-gray-300 dark:bg-gray-700 dark:text-white focus:ring-indigo-500"
                                    >
                                        <option value="">
                                            Belum Ditugaskan
                                        </option>
                                        {users.map((user) => (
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

                            {/* Label option */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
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
                                                    editForm.data.label ===
                                                    opt.name
                                                ) {
                                                    editForm.setData(
                                                        (prev) => ({
                                                            ...prev,
                                                            label: "",
                                                            label_color: "",
                                                        }),
                                                    );
                                                } else {
                                                    editForm.setData(
                                                        (prev) => ({
                                                            ...prev,
                                                            label: opt.name,
                                                            label_color: opt.bg,
                                                        }),
                                                    );
                                                }
                                            }}
                                            className={
                                                editForm.data.label === opt.name
                                                    ? `border-indigo-600 ring-1 ring-indigo-500`
                                                    : `border-transparent bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600`
                                            }
                                        >
                                            {opt.name}
                                        </button>
                                    ))}
                                </div>
                            </div>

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
        </AuthenticatedLayout>
    );
}
