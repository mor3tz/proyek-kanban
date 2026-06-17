import React from "react";
import { usePage, router } from "@inertiajs/react";
import dayjs from "dayjs";
import axios from "axios";

const Header = () => {
    const {
        invitations = [],
        friends = [],
        friendRequests = [],
    } = usePage().props;
    const [showNotif, setShowNotif] = React.useState(false);
    const [showFriends, setShowFriends] = React.useState(false);

    const [searchQuery, setSearchQuery] = React.useState("");
    const [searchResults, setSearchResults] = React.useState([]);

    // Ref untuk mendeteksi klik di luar dropdown notifikasi
    const notifRef = React.useRef(null);
    const friendsRef = React.useRef(null);

    // Menangani pencarian user dinamis saat input di ketik
    React.useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            if (searchQuery.trim().length > 1) {
                axios
                    .get(route("friends.search", { q: searchQuery }))
                    .then((res) => {
                        setSearchResults(res.data);
                    });
            } else {
                setSearchResults([]);
            }
        }, 300);

        return () => clearTimeout(delayDebounceFn);
    }, [searchQuery]);

    React.useEffect(() => {
        const interval = setInterval(() => {
            // Reload komponen secara diam-diam di latar belakang untuk memperbarui data friends
            router.reload({ only: ["friends"] });
        }, 30000); // Cek setiap 30 detik

        return () => clearInterval(interval);
    }, []);

    // menangani pencarian user dinamis saat input diketik
    const handleAddFriend = (userId) => {
        router.post(
            route("friends.add"),
            { friend_id: userId },
            {
                onSuccess: () => {
                    axios
                        .get(route("friends.search", { q: searchQuery }))
                        .then((res) => {
                            setSearchResults(res.data);
                        });
                },
            },
        );
    };

    const handleAcceptFriend = (userId) => {
        router.post(route("friends.accept", { friend_id: userId }, {
            preserveScroll: true,
            onSuccess: () => {
                if (searchQuery.trim().length > 1) {
                    axios
                        .get(route("friends.search", { q: searchQuery }))
                        .then((res) => {
                            setSearchResults(res.data);
                        });
                }
            }
        }));
    };

    const handleRejectFriend = (userId) => {
        if (confirm("Are you sure you want to reject this invitation?")) {
            router.post(route("friends.reject", { friend_id: userId }, {
                preserveScroll: true,
                onSuccess: () => {
                    if (searchQuery.trim().length > 1) {
                        axios
                            .get(route("friends.search", { q: searchQuery }))
                            .then((res) => {
                                setSearchResults(res.data);
                            });
                    }
                }
            }));
        }
    };

    // Menambahkan event listener untuk mendeteksi klik di luar dropdown notifikasi
    React.useEffect(() => {
        const handleClickOutside = (event) => {
            if (notifRef.current && !notifRef.current.contains(event.target)) {
                setShowNotif(false);
            }
            if (
                friendsRef.current &&
                !friendsRef.current.contains(event.target)
            ) {
                setShowFriends(false);
            }
        };

        if (showNotif || showFriends) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [showNotif, showFriends]);

    // Fungsi untuk menerima undangan
    const handleAccept = (projectId) => {
        router.post(
            route("members.accept", projectId),
            {},
            {
                onSuccess: () => {
                    setShowNotif(false);
                },
            },
        );
    };

    // Fungsi untuk menolak undangan dengan konfirmasi
    const handleReject = (projectId) => {
        if (confirm("Are you sure you want to reject this invitation?")) {
            router.post(
                route("members.reject", projectId),
                {},
                {
                    onSuccess: () => {
                        setShowNotif(false);
                    },
                },
            );
        }
    };

    // Fungsi helper untuk membuat inisial nama
    const getInitials = (name) => {
        if (!name) return "?";
        const parts = name.split(" ");
        if (parts.length >= 2) {
            return (parts[0][0] + parts[1][0]).toUpperCase();
        }
        return name[0].toUpperCase();
    };

    return (
        <div className="flex items-center gap-4">
            {/* BUTTON NOTIFIKASI */}
            <div className="relative" ref={notifRef}>
                <button
                    onClick={() => setShowNotif(!showNotif)}
                    className="btn relative border border-gray-300 px-2 py-1 rounded-xl shadow-sm hover:bg-gray-200 transition"
                >
                    <i className="ri-notification-line text-lg"></i>

                    {invitations.length > 0 && (
                        <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white animate-pulse">
                            {invitations.length}
                        </span>
                    )}
                </button>

                {/* Dropdown Box Notifikasi */}
                {showNotif && (
                    <div className="absolute right-0 mt-2 w-80 rounded-xl border border-gray-200 bg-white p-2 shadow-xl z-50 animate-fade-in">
                        <div className="border-b border-gray-100 pb-2 px-2 font-semibold text-sm text-gray-700 flex justify-between items-center">
                            <span>Notifications</span>
                            {invitations.length > 0 && (
                                <span className="text-[11px] bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full font-medium">
                                    {invitations.length} Baru
                                </span>
                            )}
                        </div>

                        <div className="max-h-80 overflow-y-auto pt-1">
                            {invitations.length === 0 ? (
                                <p className="text-center text-xs text-gray-400 py-4">
                                    Tidak ada notifikasi baru.
                                </p>
                            ) : (
                                invitations.map((inv) => (
                                    <div
                                        key={inv.id}
                                        className="flex gap-3 rounded-lg p-2.5 hover:bg-gray-50 border-b border-gray-50 last:border-0 transition items-start"
                                    >
                                        {/* AVATAR INISIAL USER */}
                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700 uppercase tracking-wider">
                                            {getInitials(inv.owner?.name)}
                                        </div>

                                        {/* KONTEN NOTIFIKASI */}
                                        <div className="flex-1 min-w-0">
                                            <div className="text-xs text-gray-600 leading-relaxed break-words">
                                                <span className="font-semibold text-gray-950">
                                                    {inv.owner?.name ||
                                                        "Seseorang"}
                                                </span>{" "}
                                                mengundang Anda ke proyek{" "}
                                                <span className="font-bold text-indigo-600">
                                                    "{inv.name}"
                                                </span>
                                                .
                                            </div>

                                            <div className="flex justify-between items-center mt-2 gap-2">
                                                {/* TANGGAL */}
                                                <span className="text-[10px] text-gray-400 flex items-center gap-1 shrink-0">
                                                    <i className="ri-time-line text-[11px]"></i>
                                                    {dayjs(
                                                        inv.created_at,
                                                    ).format("DD MMM, HH:mm")}
                                                </span>

                                                {/* TOMBOL AKSI */}
                                                <div className="flex gap-1.5 shrink-0">
                                                    <button
                                                        onClick={() =>
                                                            handleReject(inv.id)
                                                        }
                                                        className="rounded border border-gray-200 bg-white px-2 py-1 text-[11px] font-medium text-gray-500 hover:bg-gray-50 transition"
                                                    >
                                                        Reject
                                                    </button>
                                                    <button
                                                        onClick={() =>
                                                            handleAccept(inv.id)
                                                        }
                                                        className="rounded bg-indigo-600 px-2 py-1 text-[11px] font-medium text-white hover:bg-indigo-700 shadow-sm transition"
                                                    >
                                                        Accept
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}
            </div>
            {/* BUTTON & DROPDOWN FRIENDS (UX Baru) */}
            <div className="relative" ref={friendsRef}>
                <button
                    onClick={() => setShowFriends(!showFriends)}
                    className="btn relative border border-gray-300 px-2 py-1 rounded-xl shadow-sm hover:bg-gray-200 transition"
                >
                    <i className="ri-user-3-line text-lg"></i>
                    {/* Badge tanda jika ada permintaan pertemanan masuk */}
                    {friendRequests.length > 0 && (
                        <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-[9px] font-bold text-white animate-bounce">
                            {friendRequests.length}
                        </span>
                    )}
                </button>

                {showFriends && (
                    <div className="absolute right-0 mt-2 w-80 rounded-xl border border-gray-200 bg-white p-3 shadow-xl z-50 animate-fade-in">
                        <div className="text-sm font-semibold text-gray-700 mb-2">
                            Friends Management
                        </div>

                        {/* INPUT SEARCH */}
                        <div className="relative mb-3">
                            <input
                                type="text"
                                placeholder="Cari nama atau email..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full text-xs rounded-lg border border-gray-300 px-2.5 py-1.5 focus:border-indigo-500 focus:outline-none"
                            />
                        </div>

                        {/* HASIL PENCARIAN DENGAN UX KONDISIONAL TOMBOL */}
                        {searchResults.length > 0 && (
                            <div className="border border-gray-100 bg-gray-50 rounded-lg p-1.5 mb-3 flex flex-col gap-1 max-h-40 overflow-y-auto">
                                <span className="text-[10px] uppercase font-bold text-gray-400 px-1">
                                    Hasil Pencarian:
                                </span>
                                {searchResults.map((user) => (
                                    <div
                                        key={user.id}
                                        className="flex justify-between items-center bg-white p-1.5 rounded border border-gray-100"
                                    >
                                        <div className="flex flex-col min-w-0">
                                            <span className="text-xs font-medium text-gray-800 truncate">
                                                {user.name}
                                            </span>
                                        </div>

                                        {/* Kondisi Tombol berdasarkan Status Hubungan */}
                                        {user.friendship_status ===
                                        "accepted" ? (
                                            <span className="text-[10px] text-green-600 font-medium bg-green-50 px-2 py-0.5 rounded">
                                                Friend
                                            </span>
                                        ) : user.friendship_status ===
                                          "pending" ? (
                                            user.is_sender ? (
                                                <span className="text-[10px] text-orange-600 font-medium bg-orange-50 px-2 py-0.5 rounded">
                                                    Requested
                                                </span>
                                            ) : (
                                                <button
                                                    onClick={() =>
                                                        handleAcceptFriend(
                                                            user.id,
                                                        )
                                                    }
                                                    className="bg-emerald-600 text-white rounded px-2 py-0.5 text-[10px] font-medium hover:bg-emerald-700"
                                                >
                                                    Accept
                                                </button>
                                            )
                                        ) : (
                                            <button
                                                onClick={() =>
                                                    handleAddFriend(user.id)
                                                }
                                                className="bg-indigo-600 text-white rounded px-2 py-0.5 text-[10px] font-medium hover:bg-indigo-700"
                                            >
                                                Add Friend
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* PERMINTAAN PERTEMANAN MASUK (INCOMING REQUESTS) */}
                        {friendRequests.length > 0 && (
                            <div className="mb-3">
                                <div className="text-[11px] font-bold text-indigo-600 uppercase tracking-wider mb-1">
                                    Permintaan Masuk ({friendRequests.length})
                                </div>
                                <div className="flex flex-col gap-1 max-h-32 overflow-y-auto bg-indigo-50/50 p-1.5 rounded-lg border border-indigo-100">
                                    {friendRequests.map((req) => (
                                        <div
                                            key={req.id}
                                            className="flex justify-between items-center bg-white p-1.5 rounded-md shadow-sm"
                                        >
                                            <span className="text-xs font-medium text-gray-800 truncate max-w-[120px]">
                                                {req.name}
                                            </span>
                                            <div className="flex gap-1">
                                                <button
                                                    onClick={() =>
                                                        handleRejectFriend(
                                                            req.id,
                                                        )
                                                    }
                                                    className="text-[10px] font-medium text-gray-500 border border-gray-200 px-1.5 py-0.5 rounded bg-white hover:bg-gray-50"
                                                >
                                                    Decline
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        handleAcceptFriend(
                                                            req.id,
                                                        )
                                                    }
                                                    className="text-[10px] font-medium text-white px-1.5 py-0.5 rounded bg-indigo-600 hover:bg-indigo-700"
                                                >
                                                    Accept
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="border-t border-gray-100 my-2"></div>

                        {/* DAFTAR TEMAN AKTIF */}
                        <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 flex justify-between items-center">
                            <span>Daftar Teman ({friends.length})</span>
                            {/* Tombol See All menggunakan Link Inertia */}
                            <a
                                href={route("friends.index")}
                                className="text-[10px] text-indigo-600 hover:underline normal-case font-semibold"
                            >
                                See All
                            </a>
                        </div>

                        <div className="flex flex-col gap-1 max-h-40 overflow-y-auto">
                            {friends.length === 0 ? (
                                <p className="text-center text-xs text-gray-400 py-2">
                                    Belum ada teman.
                                </p>
                            ) : (
                                friends.map((friend) => (
                                    <div
                                        key={friend.id}
                                        className="flex gap-2.5 items-center p-1.5 hover:bg-gray-50 rounded-lg transition relative"
                                    >
                                        {/* Avatar dengan Indikator Status */}
                                        <div className="relative">
                                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-100 text-[10px] font-semibold text-gray-600 uppercase">
                                                {getInitials(friend.name)}
                                            </div>
                                            {/* Lingkaran status online/offline */}
                                            <span
                                                className={`absolute bottom-0 right-0 block h-2 w-2 rounded-full ring-2 ring-white ${friend.is_online ? "bg-green-500" : "bg-gray-400"}`}
                                            />
                                        </div>

                                        <div className="flex flex-col min-w-0">
                                            <span className="text-xs font-medium text-gray-800 truncate">
                                                {friend.name}
                                            </span>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Header;
