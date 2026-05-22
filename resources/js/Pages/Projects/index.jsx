import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head } from "@inertiajs/react";
import Header from "@/Components/Header";
import { router } from "@inertiajs/react";
import ProjectCard from "@/Components/ProjectCard";

export default function Project({ projects, auth }) {
    const addNewProject = () => {
        router.visit(route("projects.create"));
    };
    return (
        <AuthenticatedLayout
        //
        >
            <Head title="Project" />
            <header className="flex items-center justify-between gap-4">
                {/* Title */}
                <div>
                    <h1 className="text-xl font-bold">Project</h1>
                </div>

                {/* Header button Group */}
                <Header />
            </header>
            <hr className="my-7 w-[calc(100%+2rem)] -mx-4 lg:-mx-8" />
            <main>
                <h1 className="text-2xl font-bold">Projects List Here </h1>

                <div className="mt-4 flex items-center justify-end">
                    <div className="flex items-center rounded-lg overflow-hidden shadow-sm">
                        {/* Tombol utama */}
                        <button
                            type="button"
                            onClick={addNewProject}
                            className="bg-blue-500 border border-blue-500 flex items-center gap-2 text-sm px-4 py-2 hover:bg-blue-600 hover:border-blue-600 text-white"
                        >
                            <i className="ri-add-line"></i>
                            <span>Add New</span>
                        </button>
                    </div>
                </div>

                {/* section project */}
                <section className="mt-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {projects.map((project) => (
                        <ProjectCard key={project.id} project={project} />
                    ))}
                </section>
            </main>
        </AuthenticatedLayout>
    );
}
