import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { validateAuthoritativeSession } from "@/lib/auth/authoritativeSession";
import { env } from "@/lib/env";
import { DemoVerification } from "./DemoVerification";

export const dynamic = "force-dynamic";

export const metadata = { title: "Verifikasi akun | NgeBekasinYuk" };

export default async function VerificationPage() {
  const user = await validateAuthoritativeSession();
  const demo =
    env.DEMO_KYC_PROVIDER && ["development", "test"].includes(env.APP_ENV);
  return (
    <div className="mx-auto w-full max-w-xl px-4 py-8 space-y-6">
      <Link
        href="/profile"
        className="inline-flex items-center min-h-11 text-primary font-semibold"
      >
        Kembali ke profil
      </Link>
      <h1 className="text-2xl font-bold">Verifikasi akun</h1>
      <section className="rounded-2xl bg-surface-card border border-surface-border p-6 space-y-3">
        <h2 className="flex gap-2 font-bold items-center">
          <ShieldCheck aria-hidden="true" className="text-primary" />
          Status akun
        </h2>
        {!user ? (
          <Link
            className="inline-flex min-h-11 items-center text-primary underline"
            href="/login?next=/profile/verification"
          >
            Masuk untuk melihat status verifikasi
          </Link>
        ) : (
          <p>
            {user.isVerified
              ? "Akun ini sudah terverifikasi."
              : "Akun ini belum terverifikasi."}
          </p>
        )}
        <p className="text-sm text-text-secondary">
          Layanan verifikasi identitas belum tersedia. Jangan kirim NIK, foto
          KTP, atau swafoto lewat chat.
        </p>
      </section>
      {demo && user && <DemoVerification />}
    </div>
  );
}
