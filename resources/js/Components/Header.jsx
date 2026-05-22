import React from "react";

const Header = () => {
    return (
        <div className="flex items-center gap-4">
            <button className="btn btn-primary border border-gray-300 px-2 py-1 rounded-xl shadow-sm hover:bg-gray-200">
                <i class="ri-notification-line"></i>
            </button>
            <button className="btn btn-primary border border-gray-300 px-2 py-1 rounded-xl shadow-sm hover:bg-gray-200">
                <i class="ri-search-line"></i>
            </button>
            <button className="btn btn-primary border border-gray-300 px-2 py-1 rounded-xl shadow-sm hover:bg-gray-200">
                <i class="ri-stackshare-line"></i>
            </button>
        </div>
    );
};

export default Header;
