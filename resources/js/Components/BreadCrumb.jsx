import React from "react";
import { Link } from "@inertiajs/react";
export default function BreadCrumb({ items = [] }) {
    return (
        <nav className="flex items-center text-sm text-gray-700">
            {items.map((item, index) => {
                const isLastItem = index === items.length - 1;
                return (
                    <React.Fragment key={index}>
                        {/* Separator */}
                        {index > 0 && (
                            <span className="mx-2">
                                <i className="ri-arrow-right-s-line"></i>
                            </span>
                        )}
                        {/* Link */}
                        {isLastItem ? (
                            <span className="font-medium text-gray-900">
                                {item.label}
                            </span>
                        ) : (
                            <Link href={item.href}>{item.label}</Link>
                        )}
                    </React.Fragment>
                );
            })}
        </nav>
    );
}
