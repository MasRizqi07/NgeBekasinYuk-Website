"use client";
import { useIsMounted } from "@/lib/hooks/useIsMounted";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Mail } from "lucide-react";
import { useUserStore } from "@/stores/useUserStore";
import { useToast } from "@/components/ui/Toast";
import { resolveSafeRedirectPath } from "@/lib/auth/redirect";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setAuthenticatedUser, syncSession } = useUserStore();
  const { showToast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const ready = useIsMounted();
  const [isLoading, setIsLoading] = useState(false);

  const redirectTarget = resolveSafeRedirectPath(
    searchParams.get("next") || searchParams.get("redirect")
  );

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setErrorMessage("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.user) {
        const msg = data.message || "Email atau kata sandi tidak cocok.";
        setErrorMessage(msg);
        return;
      }

      setAuthenticatedUser(data.user);
      await syncSession();
      if (!useUserStore.getState().isLoggedIn) {
        setErrorMessage("Sesi belum aktif. Periksa koneksi dan izin cookie lalu coba lagi.");
        return;
      }
      router.replace(redirectTarget);
      router.refresh();
    } catch {
      const msg = "Terjadi kendala jaringan saat masuk.";
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="bg-surface-container-lowest rounded-3xl p-5 md:p-8 border border-outline-variant shadow-sm space-y-4 text-sm">
      <div className="text-center space-y-1">
        <h1 className="text-xl font-black text-on-surface">Masuk ke Akun</h1>
        <p className="text-on-surface-variant">
          Gunakan email yang kamu pakai saat mendaftar.
        </p>
      </div>

      {errorMessage && (
        <div role="alert" className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl font-semibold">
          {errorMessage}
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          showToast(
            "Masuk dengan Google belum tersedia di mode demo. Silakan gunakan email dan kata sandi akun terdaftar.",
            "info"
          );
        }}
        className="w-full min-h-11 p-2 bg-surface-container-low hover:underline active:bg-surface-container text-on-surface-variant rounded-xl font-semibold border border-outline flex items-center justify-center gap-2.5"
      >
        <svg aria-hidden="true" className="size-4 shrink-0" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
          />
        </svg>
        <span>Kenapa Google belum tersedia?</span>
      </button>

      <form onSubmit={handleLogin} inert={!ready} aria-busy={!ready || isLoading} className="space-y-3.5">
        <div className="space-y-1">
          <label htmlFor="email" className="font-bold text-on-surface">Alamat email</label>
          <div className="relative flex items-center">
            <Mail aria-hidden="true" className="pointer-events-none size-4 text-on-surface-variant absolute left-3" />
            <input
              disabled={!ready}
              type="email"
              id="email"
              name="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full min-w-0 text-base pl-10 pr-3 py-2.5 rounded-xl bg-surface-container-low text-on-surface border border-outline"
            />
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between items-center">
            <label htmlFor="password" className="font-bold text-on-surface">Kata sandi</label>
            <button
              type="button"
              onClick={() => setVisible(!visible)}
              aria-controls="password"
              className="text-xs min-h-11 text-brand-primary hover:underline active:underline font-semibold"
            >
              {visible ? "Sembunyikan" : "Tampilkan"}
            </button>
          </div>
          <div className="relative flex items-center">
            <Lock aria-hidden="true" className="pointer-events-none size-4 text-on-surface-variant absolute left-3" />
            <input
              disabled={!ready}
              type={visible ? "text" : "password"}
              id="password"
              name="password"
              autoComplete="current-password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-w-0 text-base pl-10 pr-3 py-2.5 rounded-xl bg-surface-container-low text-on-surface border border-outline"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={!ready || isLoading}
          className="w-full min-h-11 py-3 bg-brand-primary text-white rounded-xl font-bold hover:bg-brand-primary-hover hover:underline active:scale-[.99] disabled:opacity-75"
        >
          <span>{isLoading ? "Memproses..." : "Masuk ke Akun"}</span>
        </button>
      </form>

      <div className="text-center pt-2">
        <span className="text-on-surface-variant">Belum punya akun? </span>
        <Link href="/register" className="inline-flex items-center min-h-11 font-bold text-brand-primary hover:underline active:underline">
          Daftar Sekarang
        </Link>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div role="status" className="bg-surface-container-lowest rounded-3xl p-6 min-h-96">Memuat formulir masuk…</div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
