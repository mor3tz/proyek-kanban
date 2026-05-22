import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { RiMoreFill } from "react-icons/ri";

export default function DropdownRadix() {
    return (
        <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
                <button className="p-2  text-gray-500 rounded-lg hover:bg-gray-300 transition">
                    <RiMoreFill className="text-lg" />
                </button>
            </DropdownMenu.Trigger>

            <DropdownMenu.Portal>
                <DropdownMenu.Content
                    sideOffset={8}
                    className="
                        min-w-[200px]
                        bg-white
                        rounded-2xl
                        shadow-lg
                        border
                        border-gray-100
                        p-2
                    "
                >
                    <DropdownMenu.Item className="px-3 py-2 rounded-lg text-sm hover:bg-gray-100 outline-none cursor-pointer">
                        Edit
                    </DropdownMenu.Item>

                    <DropdownMenu.Item className="px-3 py-2 rounded-lg text-sm hover:bg-gray-100 outline-none cursor-pointer">
                        Duplicate
                    </DropdownMenu.Item>

                    <DropdownMenu.Separator className="h-px bg-gray-200 my-2" />

                    <DropdownMenu.Item className="px-3 py-2 rounded-lg text-sm hover:bg-gray-100 outline-none cursor-pointer">
                        Archive
                    </DropdownMenu.Item>

                    <DropdownMenu.Sub>
                        <DropdownMenu.SubTrigger
                            className="
                                px-3 py-2
                                rounded-lg
                                text-sm
                                hover:bg-gray-100
                                outline-none
                                cursor-pointer
                                flex justify-between
                            "
                        >
                            More <i class="ri-arrow-right-s-line"></i>
                        </DropdownMenu.SubTrigger>

                        <DropdownMenu.Portal>
                            <DropdownMenu.SubContent
                                className="
                                    min-w-[180px]
                                    bg-white
                                    rounded-2xl
                                    shadow-lg
                                    border
                                    border-gray-100
                                    p-2
                                "
                            >
                                <DropdownMenu.Item className="px-3 py-2 rounded-lg text-sm hover:bg-gray-100 cursor-pointer">
                                    Move to project
                                </DropdownMenu.Item>

                                <DropdownMenu.Item className="px-3 py-2 rounded-lg text-sm hover:bg-gray-100 cursor-pointer">
                                    Move to folder
                                </DropdownMenu.Item>
                            </DropdownMenu.SubContent>
                        </DropdownMenu.Portal>
                    </DropdownMenu.Sub>

                    <DropdownMenu.Separator className="h-px bg-gray-200 my-2" />

                    <DropdownMenu.Item className="px-3 py-2 rounded-lg text-sm text-red-500 hover:bg-red-50 outline-none cursor-pointer">
                        Delete
                    </DropdownMenu.Item>
                </DropdownMenu.Content>
            </DropdownMenu.Portal>
        </DropdownMenu.Root>
    );
}
