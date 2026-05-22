import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { useForm } from "@inertiajs/react";
export default function AddProjects({}) {
    const { data, setData, post, processing, errors } = useForm({
        name: "",
        description: "",
        deadline: "",
        status: "",
    });

    const addProject = (e) => {
        e.preventDefault();
        post(route("projects.store"));
    };

    const status = [
        {
            id: 1,
            name: "Ongoing",
        },
        {
            id: 2,
            name: "Pending",
        },
    ];

    return (
        <AuthenticatedLayout>
            <div className="p-4  h-screen overflow-hidden">
                <h1>AddProjects</h1>
                <form onSubmit={addProject} className="flex flex-col gap-2">
                    <label>Name</label>
                    <input
                        type="text"
                        name="name"
                        placeholder="name"
                        value={data.name}
                        onChange={(e) => setData("name", e.target.value)}
                    />
                    <label>Description</label>
                    <input
                        type="text"
                        name="description"
                        placeholder="Description"
                        value={data.description}
                        onChange={(e) => setData("description", e.target.value)}
                    />
                    <label>Deadline</label>
                    <input
                        type="date"
                        name="deadline"
                        value={data.deadline}
                        onChange={(e) => setData("deadline", e.target.value)}
                    />
                    <label>Status</label>
                    <select
                        value={data.status}
                        onChange={(e) => setData("status", e.target.value)}
                    >
                        <option value="">Please Select</option>
                        {status.map((item) => (
                            <option value={item.name} key={item.id}>{item.name}</option>
                        ))}
                    </select>

                    <button type="submit" disabled={processing}>
                        Submit
                    </button>
                    {errors.name && <p>{errors.name}</p>}
                    {errors.description && <p>{errors.description}</p>}
                    {errors.deadline && <p>{errors.deadline}</p>}
                    {errors.status && <p>{errors.status}</p>}
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
