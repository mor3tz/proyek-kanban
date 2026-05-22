import React from "react";
import { Link } from "@inertiajs/react";

export default function ProjectCard({ project }) {
    return (
        <div className="card w-96 shadow-xl hover:shadow-2xl transition duration-300 border border-gray-300 ease-in-out rounded-xl bg-[#e9e9e9]">
            <div className="card-body p-4">
                <div className="flex items-center justify-between">
                    <h2 className="card-title text-lg font-bold ">
                        {project.name}
                    </h2>
                    <button
                        type="button"
                        className="btn btn-ghost btn-sm text-gray-600 border hover:border-gray-300 rounded-full"
                    >
                        <i class="ri-more-2-line text-lg"></i>
                    </button>
                </div>
                <p className="text-sm text-gray-600 mt-2 truncate">
                    {project.description}
                </p>
                <div className="flex py-2 flex-col">
                    <p className="text-sm text-gray-600">
                        Deadline: {project.deadline}
                    </p>
                    <p className="text-sm text-gray-600">
                        Status: {project.status}
                    </p>
                </div>
                <div className="card-actions justify-end mt-4 flex">
                    {/* Button to view details project */}
                    <Link
                        href={route("projects.show", project.id)}
                        className="btn btn-primary px-4 py-2 text-white text-sm bg-[#1772A7] hover:bg-[#1b86c4]  rounded-xl"
                    >
                        Details
                        <i className="ri-arrow-right-line ms-2"></i>
                    </Link>
                </div>
            </div>
        </div>
    );
}
