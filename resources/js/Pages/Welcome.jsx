import { Head, Link } from "@inertiajs/react";

import icon1 from "../assets/approved.png";
import icon2 from "../assets/approved1.png";
import icon3 from "../assets/rocket.png";
import icon4 from "../assets/creative-brain.png";
import icon5 from "../assets/creativity.png";

export default function Welcome() {
    return (
        <div className=" p-4 bg-[#e9e9e9] h-screen overflow-hidden">
            <Head title="Kanban" />

            <header className="flex items-center justify-between gap-4 p-4 bg-[#e9e9e9]">
                <div className="flex items-center gap-3">
                    <img src={icon1} alt="Logo" className="w-10 h-10" />
                    <span className="text-lg font-semibold">Kanban</span>
                </div>
                {/* Navbar */}
                <nav className="flex items-center gap-4 text-black ">
                    <Link
                        href="/login"
                        className="text-sm font-medium hover:text-[#f1f1f1] hover:bg-[#1772A7] py-2 px-4 border border-gray-300 rounded-md"
                    >
                        Login
                    </Link>
                    <Link
                        href="/register"
                        className="text-sm font-medium hover:text-[#f1f1f1] hover:bg-[#1772A7] py-2 px-4 border border-gray-300 rounded-md"
                    >
                        Register
                    </Link>
                </nav>
            </header>
            {/* Main Content */}
            <main className="flex min-h-[calc(100vh-152px)] flex-col items-center justify-center gap-6 rounded p-4 border border-gray-300 bg-[#e9e9e9]">
                <img
                    src={icon1}
                    alt="Kanban illustration"
                    className="w-32 h-32"
                />

                <img className="icon2" src={icon2} alt="" />
                <img className="icon3" src={icon3} alt="" />
                <img className="icon4" src={icon4} alt="" />
                <img className="icon5" src={icon5} alt="" />

                <div className="text-center">
                    <h1 className="text-5xl font-semibold">
                        Think, Plan, <span className="text-[#1772A7]">Do</span>
                    </h1>
                    <h2 className="mt-2 text-2xl text-gray-700">
                        all in one place
                    </h2>
                    <p className="mt-4 text-base text-gray-600 max-w-xl mx-auto">
                        Efficiently manage your projects and boost productivity.
                    </p>
                </div>

                {/* CTA Button */}
                <div className="flex justify-center">
                    <button className="mt-4 rounded bg-[#1772A7] px-6 py-3 text-white transition hover:bg-[#1d8ccc]">
                        Get Started
                    </button>
                </div>
            </main>
        </div>
    );
}
