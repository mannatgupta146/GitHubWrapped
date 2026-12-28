"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "@/components/ui/ThemeToggle";

export default function Navbar() {
  const pathname = usePathname();

  const links = [
    { href: "/", label: "Wrapped" },
    { href: "/compare", label: "Compare" },
    { href: "/demo", label: "Demo" },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[#d0d7de] bg-[#f6f8fa]/90 px-6 py-3 backdrop-blur-md dark:border-[#30363d] dark:bg-[#0d1117]/90 sm:px-10">
      <div className="mx-auto grid max-w-6xl grid-cols-3 items-center">
        <Link href="/" className="flex items-center gap-2.5 justify-self-start">
          <svg
            height="22"
            width="22"
            viewBox="0 0 16 16"
            fill="currentColor"
            className="text-[#1f2328] dark:text-[#e6edf3]"
            aria-hidden="true"
          >
            <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
          </svg>
          <span className="text-sm font-semibold tracking-tight text-[#1f2328] dark:text-[#e6edf3]">
            GitHub Wrapped
          </span>
        </Link>

        <nav className="flex items-center justify-center gap-2 justify-self-center">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`group relative px-2 py-1.5 text-xs font-medium transition-colors duration-200 active:scale-95 ${
                  active
                    ? "text-[#1f2328] dark:text-[#e6edf3]"
                    : "text-[#656d76] hover:text-[#1f2328] dark:text-[#9198a1] dark:hover:text-[#e6edf3]"
                }`}
              >
                {link.label}
                <span
                  className={`absolute bottom-0 left-2 right-2 h-0.5 origin-left rounded-full transition-transform duration-300 ease-out ${
                    active
                      ? "scale-x-100 bg-[#1a7f37] dark:bg-[#3fb950]"
                      : "scale-x-0 bg-[#656d76]/50 group-hover:scale-x-100 dark:bg-[#9198a1]/50"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        <div className="justify-self-end">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
