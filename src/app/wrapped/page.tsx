import Navbar from "@/components/layout/Navbar";
import UsernameForm from "@/app/(home)/_components/UsernameForm";

export default function WrappedPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f6f8fa] text-[#1f2328] dark:bg-[#0d1117] dark:text-[#e6edf3]">
      <Navbar />

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <div className="w-full space-y-6">
          <div className="space-y-2">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#656d76] dark:text-[#8b949e]">
              GitHub Wrapped
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Unwrap any GitHub profile.
            </h1>
            <p className="text-sm text-[#656d76] dark:text-[#9198a1]">
              Enter a public GitHub username and choose a year to generate their
              interactive story.
            </p>
          </div>

          <div className="flex justify-center">
            <UsernameForm />
          </div>
        </div>
      </main>
    </div>
  );
}
