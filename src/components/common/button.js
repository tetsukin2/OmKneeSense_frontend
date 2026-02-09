// src/components/ui/Button.js
"use client";

import Link from "next/link";

function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

export default function Button({
  children,
  bg = "bg-gray-900",
  hover = "hover:bg-gray-800",
  text = "text-white",
  size = "md",
  rounded = "rounded-md",
  loading = false,
  disabled = false,
  href,
  leadingIcon: LeadingIcon,
  trailingIcon: TrailingIcon,
  className,
  ...props
}) {
  const sizeClasses =
    size === "sm"
      ? "h-8 px-3 text-sm"
      : size === "lg"
      ? "h-12 px-5 text-base"
      : "h-10 px-4 text-sm";

  const base =
    "inline-flex items-center justify-center gap-2 font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-black/20 disabled:opacity-50 disabled:cursor-not-allowed";

  const classes = cn(base, sizeClasses, rounded, text, bg, hover, className);

  const content = (
    <>
      {loading && (
        <span
          className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/60 border-t-transparent"
          aria-hidden="true"
        />
      )}
      {!loading && LeadingIcon && <LeadingIcon className="h-4 w-4" />}
      <span>{children}</span>
      {!loading && TrailingIcon && <TrailingIcon className="h-4 w-4" />}
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className={classes}
        aria-disabled={disabled || loading}
        {...props}
      >
        {content}
      </Link>
    );
  }

  return (
    <button className={classes} disabled={disabled || loading} {...props}>
      {content}
    </button>
  );
}
