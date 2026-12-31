import React from "react";
import { Navbar } from "@/components/shared/Navbar";
import { MobileBottomNav } from "@/components/shared/MobileBottomNav";
import { Footer } from "@/components/shared/Footer";
import { env } from "@/lib/env";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh flex flex-col bg-surface pb-[calc(4rem+env(safe-area-inset-bottom))] sm:pb-0">
      {env.APP_ENV === "test" ||
      env.APP_ENV === "development" ||
      env.SANDBOX_MODE ? (
        <p className="text-center px-4 py-1 bg-brand-primary text-white text-xs font-semibold">
          Mode uji · Gunakan data contoh. Pembayaran dan pencairan hanya
          simulasi.
        </p>
      ) : null}
      <Navbar />
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 w-full min-w-0 flex flex-col"
      >
        {children}
      </main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}
