// src/components/common/header.js
"use client";

export default function Header() {
  return (
    <header className="sticky top-0 z-40 h-20 bg-white/90 backdrop-blur rounded-md mb-4 shadow-sm">
      <div className="mx-auto flex h-full w-full items-center gap-3 px-6">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <img
            src="/images/Omknee.png"
            alt="Omknee logo"
            className="h-12 w-12 object-contain shrink-0"
          />
          <div className="leading-none">
            <div className="text-lg sm:text-xl font-extrabold tracking-tight">
              OMKNEESENSE
            </div>
            <div className="text-[10px] sm:text-xs text-gray-500 tracking-wide uppercase">
              Computer Vision Toolkit
            </div>
          </div>
        </div>

        {/* Right side */}
        <div className="ml-auto flex items-center gap-3 text-sm text-gray-500">
          <span className="hidden sm:block px-2 py-0.5 rounded-full border border-gray-200">
            prototype
          </span>
        </div>
      </div>
    </header>
  );
}
