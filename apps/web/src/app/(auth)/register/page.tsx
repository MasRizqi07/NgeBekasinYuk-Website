"use client";
import { useIsMounted } from "@/lib/hooks/useIsMounted";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, User, Phone } from "lucide-react";
import { useUserStore } from "@/stores/useUserStore";

export default function RegisterPage() {
  const router = useRouter();
  const { syncSession } = useUserStore();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [role, setRole] = useState("BUYER");
  const [errorMessage, setErrorMessage] = useState("");
  const ready = useIsMounted();
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setErrorMessage("");
    if (name.trim().length < 2) {
      setErrorMessage("Nama harus berisi minimal dua karakter.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          phone: phone || undefined,
          role,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.user) {
        setErrorMessage(data.message || "Pendaftaran gagal. Periksa kembali data yang kamu isi.");
        return;
      }

      await syncSession();
      if (useUserStore.getState().user.id !== data.user.id) {
        setErrorMessage("Akun sudah dibuat. Masuk dengan email dan kata sandi untuk melanjutkan.");
        return;
      }
      router.replace("/profile/verification");
      router.refresh();
    } catch {
      const msg = "Terjadi kendala jaringan saat pendaftaran.";
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="bg-surface-container-lowest rounded-3xl p-5 md:p-8 border border-outline-variant shadow-sm space-y-4 text-sm">
      <div className="text-center space-y-1">
        <h1 className="text-xl font-black text-on-surface">Daftar Akun Baru</h1>
        <p className="text-on-surface-variant">
          Pilih akun penjual jika kamu ingin memasang iklan.
        </p>
      </div>

      {errorMessage && (
        <div role="alert" className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl font-semibold">
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleRegister} inert={!ready} aria-busy={!ready || isLoading} className="space-y-3">
        <fieldset className="flex gap-2">
          <legend className="font-bold mb-1">Jenis akun</legend>
          {["BUYER", "SELLER"].map((value) => (
            <label key={value} className="flex flex-1 min-h-11 items-center justify-center gap-2 rounded-xl border border-outline hover:underline has-checked:font-bold has-checked:text-brand-primary">
              <input type="radio" name="role" value={value} checked={role === value} onChange={() => setRole(value)} />
              {value === "BUYER" ? "Pembeli" : "Penjual"}
            </label>
          ))}
        </fieldset>
        <div className="space-y-1">
          <label htmlFor="name" className="font-bold text-on-surface">Nama lengkap</label>
          <div className="relative flex items-center">
            <User aria-hidden="true" className="pointer-events-none size-4 text-on-surface-variant absolute left-3" />
            <input
              disabled={!ready}
              type="text"
              required
              id="name"
              name="name"
              autoComplete="name"
              minLength={2}
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-w-0 text-base pl-10 pr-3 py-2.5 rounded-xl bg-surface-container-low text-on-surface border border-outline"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="email" className="font-bold text-on-surface">Alamat email</label>
          <div className="relative flex items-center">
            <Mail aria-hidden="true" className="pointer-events-none size-4 text-on-surface-variant absolute left-3" />
            <input
              disabled={!ready}
              type="email"
              required
              id="email"
              name="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-w-0 text-base pl-10 pr-3 py-2.5 rounded-xl bg-surface-container-low text-on-surface border border-outline"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="phone" className="font-bold text-on-surface">Nomor ponsel (opsional)</label>
          <div className="relative flex items-center">
            <Phone aria-hidden="true" className="pointer-events-none size-4 text-on-surface-variant absolute left-3" />
            <input
              disabled={!ready}
              type="tel"
              id="phone"
              name="phone"
              autoComplete="tel"
              pattern="(\+62|62|0)8[1-9][0-9]{6,10}"
              title="Gunakan nomor ponsel Indonesia tanpa spasi, diawali 08 atau +628."
              placeholder="08 atau +628, tanpa spasi"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full min-w-0 text-base pl-10 pr-3 py-2.5 rounded-xl bg-surface-container-low text-on-surface border border-outline"
            />
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex flex-wrap items-center justify-between">
            <label htmlFor="password" className="font-bold text-on-surface">Kata sandi</label>
            <button type="button" aria-controls="password" onClick={() => setVisible(!visible)} className="text-xs min-h-11 font-semibold text-brand-primary hover:underline active:underline">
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
              autoComplete="new-password"
              minLength={8}
              required
              placeholder="Minimal 8 karakter"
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
          <span>{isLoading ? "Memproses..." : "Daftar Sekarang"}</span>
        </button>
      </form>

      <div className="text-center pt-2">
        <span className="text-on-surface-variant">Sudah punya akun? </span>
        <Link href="/login" className="inline-flex min-h-11 items-center font-bold text-brand-primary hover:underline active:underline">
          Masuk
        </Link>
      </div>
    </main>
  );
}
