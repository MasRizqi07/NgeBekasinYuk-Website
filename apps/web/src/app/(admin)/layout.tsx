import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { validateAuthoritativeSession } from "@/lib/auth/authoritativeSession";
import { env } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await validateAuthoritativeSession();
  if (session?.role !== "ADMIN") redirect("/");
  return (
    <div className="min-h-screen bg-surface text-on-surface lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <header className="bg-surface-container-lowest border-b lg:border-r border-outline-variant px-5 py-4">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center font-black text-xl"
        >
          NgeBekasin<span className="text-primary">Yuk</span>
        </Link>
        <p className="text-sm text-on-surface-variant">{session.name}</p>
        {env.APP_ENV !== "production" && (
          <p className="text-sm font-bold text-primary">Lingkungan uji</p>
        )}
        <nav
          aria-label="Operasional"
          className="mt-4 flex flex-wrap lg:flex-col gap-2 text-sm font-bold"
        >
          <Link
            className="flex items-center min-h-11 px-3 rounded-xl bg-surface-container hover:underline"
            href="/admin/dashboard"
          >
            Dashboard
          </Link>
          <Link
            className="flex items-center min-h-11 px-3 rounded-xl bg-surface-container hover:underline"
            href="/admin/disputes"
          >
            Mediasi sengketa
          </Link>
          <Link
            className="flex items-center min-h-11 px-3 hover:underline"
            href="/profile"
          >
            Akun saya
          </Link>
        </nav>
      </header>
      <main className="min-w-0 p-4 md:p-8 max-w-7xl w-full mx-auto">
        {children}
      </main>
    </div>
  );
}
