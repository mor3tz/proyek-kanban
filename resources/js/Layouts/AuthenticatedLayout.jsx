import ApplicationLogo from "@/Components/ApplicationLogo";
import NavLink from "@/Components/NavLink";
import ResponsiveNavLink from "@/Components/ResponsiveNavLink";
import { Link, usePage } from "@inertiajs/react";
import { useEffect, useState } from "react";

export default function AuthenticatedLayout({ header, children }) {
    const user = usePage().props.auth.user;

    const [showingNavigationDropdown, setShowingNavigationDropdown] =
        useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(true);

    useEffect(() => {
        const savedSidebarState = window.localStorage.getItem("sidebarOpen");

        if (savedSidebarState !== null) {
            setSidebarOpen(savedSidebarState === "true");
        }
    }, []);

    useEffect(() => {
        window.localStorage.setItem("sidebarOpen", String(sidebarOpen));
    }, [sidebarOpen]);

    return (
        <div className="h-screen overflow-hidden bg-gray-100">
            <div className="flex h-full">
                <aside
                    className={`sticky top-0 h-screen shrink-0 w-64 overflow-hidden border-r border-gray-200 bg-white shadow-[2px_0_12px_rgba(15,23,42,0.04)] ${
                        sidebarOpen ? "flex" : "hidden"
                    } lg:${sidebarOpen ? "flex" : "hidden"}`}
                >
                    <div className="flex h-full w-full flex-col">
                        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-5">
                            <Link href="/" className="flex items-center gap-3">
                                <ApplicationLogo className="h-10 w-auto fill-current text-gray-800" />
                                <span className="text-lg font-semibold text-gray-900">
                                    Kanban
                                </span>
                            </Link>
                            <button
                                type="button"
                                onClick={() =>
                                    setSidebarOpen(
                                        (previousState) => !previousState,
                                    )
                                }
                                aria-label={
                                    sidebarOpen
                                        ? "Hide sidebar"
                                        : "Show sidebar"
                                }
                                className={`fixed top-5 z-50 flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 shadow-lg transition-all duration-300 hover:scale-105 hover:bg-gray-50 ${
                                    sidebarOpen ? "left-60" : "left-4"
                                }`}
                            >
                                <i
                                    className={`ri-${sidebarOpen ? "arrow-left-s-line" : "arrow-right-s-line"} text-lg`}
                                />
                            </button>
                        </div>

                        <nav className="flex-1 overflow-y-auto px-3 py-5">
                            <div className="space-y-1">
                                <NavLink
                                    href={route("dashboard")}
                                    active={route().current("dashboard")}
                                >
                                    <i className="ri-dashboard-line me-2 text-lg" />
                                    Dashboard
                                </NavLink>
                            </div>
                            <div className="mt-4 space-y-1">
                                <NavLink
                                    href={route("projects.index")}
                                    active={route().current("projects.index")}
                                >
                                    <i className="ri-kanban-view me-2 text-lg"></i>
                                    Projects
                                </NavLink>
                            </div>
                        </nav>

                        <div className="border-t border-gray-200 px-4 py-5">
                            <div className="text-sm font-medium text-gray-900">
                                {user.name}
                            </div>
                            <div className="text-sm text-gray-500">
                                {user.email}
                            </div>
                            <div className="mt-4 space-y-2">
                                <Link
                                    href={route("profile.edit")}
                                    className="block rounded-md border border-gray-200 bg-white px-3 py-2  text-sm text-gray-700 transition hover:bg-gray-50"
                                >
                                    Profile
                                </Link>
                                <Link
                                    href={route("logout")}
                                    method="post"
                                    as="button"
                                    className="block w-full rounded-md bg-red-50 px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-100"
                                >
                                    Log Out
                                </Link>
                            </div>
                        </div>
                    </div>
                </aside>

                {!sidebarOpen && (
                    <div className="hidden h-full items-center justify-center border-r border-gray-200 bg-white px-2 py-6 lg:flex">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-gray-200 bg-white text-gray-700 transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            aria-label="Show sidebar"
                        >
                            <i className="ri-arrow-right-s-line text-lg" />
                        </button>
                    </div>
                )}

                <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
                    <header className="border-b border-gray-200 bg-white px-4 py-3 lg:hidden">
                        <div className="flex items-center justify-between">
                            <Link href="/" className="flex items-center gap-3">
                                <ApplicationLogo className="h-9 w-auto fill-current text-gray-800" />
                                <span className="font-semibold text-gray-900">
                                    Kanban
                                </span>
                            </Link>
                            <button
                                type="button"
                                onClick={() =>
                                    setShowingNavigationDropdown(
                                        (previousState) => !previousState,
                                    )
                                }
                                className="inline-flex items-center justify-center rounded-md p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            >
                                <svg
                                    className="h-6 w-6"
                                    stroke="currentColor"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        className={
                                            !showingNavigationDropdown
                                                ? "inline-flex"
                                                : "hidden"
                                        }
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M4 6h16M4 12h16M4 18h16"
                                    />
                                    <path
                                        className={
                                            showingNavigationDropdown
                                                ? "inline-flex"
                                                : "hidden"
                                        }
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            </button>
                        </div>
                    </header>

                    <div
                        className={
                            (showingNavigationDropdown ? "block" : "hidden") +
                            " border-b border-gray-200 bg-white lg:hidden"
                        }
                    >
                        <div className="space-y-1 px-4 py-4">
                            <ResponsiveNavLink
                                href={route("dashboard")}
                                active={route().current("dashboard")}
                            >
                                Dashboard
                            </ResponsiveNavLink>
                            <ResponsiveNavLink href={route("profile.edit")}>
                                Profile
                            </ResponsiveNavLink>
                            <ResponsiveNavLink
                                method="post"
                                href={route("logout")}
                                as="button"
                            >
                                Log Out
                            </ResponsiveNavLink>
                        </div>
                        <div className="border-t border-gray-200 px-4 py-4">
                            <div className="text-base font-medium text-gray-800">
                                {user.name}
                            </div>
                            <div className="text-sm font-medium text-gray-500">
                                {user.email}
                            </div>
                        </div>
                    </div>

                    {header && (
                        <header className="bg-white shadow sm:shadow-none lg:shadow-sm">
                            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                                {header}
                            </div>
                        </header>
                    )}

                    <main className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
                        {children}
                    </main>
                </div>
            </div>
        </div>
    );
}
