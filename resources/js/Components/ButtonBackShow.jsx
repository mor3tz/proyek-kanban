import React from "react";

export default function ButtonBackShow({ onClick }) {
    const handleClick = () => {
        if (onClick) {
            onClick();
            return;
        }
        window.history.length > 1
            ? window.history.back()
            : (window.location.href = "/projects");
    };
    return (
        <button
            type="button"
            onClick={handleClick}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-50"
            aria-label="Back to projects"
        >
            Back
        </button>
    );
}
