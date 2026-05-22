import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import Header from "@/Components/Header";
import { Head } from "@inertiajs/react";

export default function Dashboard() {
    return (
        <AuthenticatedLayout
        //
        >
            <Head title="Dashboard" />

            <header className="flex items-center justify-between gap-4">
                {/* Title */}
                <div>
                    <img src="" alt="" />
                    <h1 className="text-xl font-bold">Dashboard</h1>
                </div>

                {/* Header button Group */}
                <Header />
            </header>
            <hr className="my-7 w-[calc(100%+2rem)] -mx-4 lg:-mx-8" />
            <main>
                <h1 className="text-2xl font-bold">This is the dashboard</h1>
                <p>On Progress...soon</p>
            </main>
        </AuthenticatedLayout>
    );
}
