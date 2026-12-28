import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import ScrollIndicator from "@/components/ui/ScrollIndicator";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "GitHub Wrapped",
  description: "Your GitHub profile, languages, streaks, and commits as an interactive story.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');var d=t?t==='dark':true;document.documentElement.classList.toggle('dark',d);}catch(e){}})();`,
          }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="flex min-h-full flex-col bg-[#f6f8fa] text-[#1f2328] overscroll-none transition-colors duration-300 dark:bg-[#0d1117] dark:text-[#e6edf3]"
      >
        <ScrollIndicator />
        {children}
      </body>
    </html>
  );
}
