import React from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";
import ButtonBackShow from "@/Components/ButtonBackShow";

// Fungsi helper inisial nama
const getInitials = (name) => {
    if (!name) return "?";
    const parts = name.split(" ");
    return parts.length >= 2
        ? (parts[0][0] + parts[1][0]).toUpperCase()
        : name[0].toUpperCase();
};

export default function Index({ auth, allFriends }) {
    // Filter teman berdasarkan status online/offline
    const onlineFriends = allFriends.filter((f) => f.is_online);
    const offlineFriends = allFriends.filter((f) => !f.is_online);

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="My Friends" />

            <div className="py-12">
                <div className="max-w-6xl mx-auto sm:px-6 lg:px-8">
                    <div className="mb-6">
                        <ButtonBackShow />
                    </div>
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-xl p-6">
                        <h2 className="text-xl font-bold text-gray-800 mb-6">
                            Daftar Semua Teman ({allFriends.length})
                        </h2>

                        {/* GRID DAFTAR TEMAN */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* BLOK ONLINE */}
                            <div className="border border-green-100 rounded-xl p-4 bg-green-50/20">
                                <h3 className="text-sm font-bold text-green-600 mb-3 flex items-center gap-1.5">
                                    <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
                                    Online ({onlineFriends.length})
                                </h3>
                                <div className="flex flex-col gap-3">
                                    {onlineFriends.length === 0 ? (
                                        <p className="text-xs text-gray-400 py-2">
                                            Tidak ada teman yang sedang online.
                                        </p>
                                    ) : (
                                        onlineFriends.map((friend) => (
                                            <div
                                                key={friend.id}
                                                className="flex items-center justify-between bg-white p-3 rounded-lg shadow-sm border border-gray-100"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="h-9 w-9 rounded-full bg-indigo-100 flex items-center justify-center text-xs font-bold text-indigo-700">
                                                        {getInitials(
                                                            friend.name,
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-semibold text-gray-800">
                                                            {friend.name}
                                                        </p>
                                                        <p className="text-xs text-gray-400">
                                                            {friend.email}
                                                        </p>
                                                    </div>
                                                </div>
                                                <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                                                    Active Now
                                                </span>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>

                            {/* BLOK OFFLINE */}
                            <div className="border border-gray-100 rounded-xl p-4 bg-gray-50/50">
                                <h3 className="text-sm font-bold text-gray-400 mb-3 flex items-center gap-1.5">
                                    <span className="h-2 w-2 rounded-full bg-gray-400"></span>
                                    Offline ({offlineFriends.length})
                                </h3>
                                <div className="flex flex-col gap-3">
                                    {offlineFriends.length === 0 ? (
                                        <p className="text-xs text-gray-400 py-2">
                                            Semua teman sedang online!
                                        </p>
                                    ) : (
                                        offlineFriends.map((friend) => (
                                            <div
                                                key={friend.id}
                                                className="flex items-center justify-between bg-white p-3 rounded-lg shadow-sm border border-gray-100"
                                            >
                                                <div className="flex items-center gap-3 opacity-75">
                                                    <div className="h-9 w-9 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600">
                                                        {getInitials(
                                                            friend.name,
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-semibold text-gray-800">
                                                            {friend.name}
                                                        </p>
                                                        <p className="text-xs text-gray-400">
                                                            {friend.email}
                                                        </p>
                                                    </div>
                                                </div>
                                                <span className="text-[10px] text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                                                    Offline
                                                </span>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
