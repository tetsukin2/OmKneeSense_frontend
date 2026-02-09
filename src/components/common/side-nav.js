"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import {
  LayoutDashboard,
  Camera,
  Briefcase,
  Settings,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Button from "@/components/common/button";

const tabs = [
  { href: "/dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/camera", label: "Camera", Icon: Camera },
  { href: "/jobs", label: "Jobs", Icon: Briefcase },
  { href: "/settings", label: "Settings", Icon: Settings },
];

export default function SideNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(true);

  return (
    <aside
      className={`rounded-md bg-gray-700 transition-all duration-200 shadow-sm ${
        open ? "w-56" : "w-14"
      }`}
    >
      <div className="flex items-center justify-end p-3">
        <Button
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle sidebar"
          bg="bg-white"
          hover="hover:bg-gray-100"
          text="text-gray-700"
          className="w-8 h-8 p-0 rounded ring-1 ring-gray-200 shadow-sm"
        >
          {open ? (
            <ChevronLeft className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
          <span className="sr-only">Toggle</span>
        </Button>
      </div>

      <nav className="px-2 pb-4">
        <ul className="space-y-1">
          {tabs.map(({ href, label, Icon }) => {
            const active = pathname === href;
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={`flex items-center gap-2 rounded px-3 py-2 text-sm transition ${
                    active
                      ? "bg-gray-900 text-white"
                      : "text-white hover:bg-gray-800"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className={open ? "inline" : "sr-only"}>{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
