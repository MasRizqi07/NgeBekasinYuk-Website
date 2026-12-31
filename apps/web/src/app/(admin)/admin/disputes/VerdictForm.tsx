"use client";

import { useState } from "react";
import { useIsMounted } from "@/lib/hooks/useIsMounted";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/Toast";
import Modal from "@/components/ui/Modal";

type Verdict = "REFUND_BUYER" | "RELEASE_SELLER";

export function VerdictForm({
  id,
  ticket,
  refund,
  release,
}: {
  id: string;
  ticket: string;
  refund: string;
  release: string;
}) {
  const ready = useIsMounted();
  const [verdict, select] = useState<Verdict>();
  const [notes, setNotes] = useState("");
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const { showToast } = useToast();
  const router = useRouter();

  async function execute() {
    if (!verdict || busy || done) return;
    setBusy(true);
    try {
      const grant = await fetch("/api/admin/step-up", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          action: "DISPUTE_VERDICT",
          resourceId: id,
        }),
      });
      const data = await grant.json();
      if (!grant.ok || !data.grantToken) {
        showToast(data.message || "Periksa kode otorisasi.", "error");
        return;
      }
      const result = await fetch(`/api/disputes/${id}/verdict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          verdict,
          adminNotes: notes.trim(),
          stepUpCode: data.grantToken,
        }),
      });
      if (!result.ok) {
        const failure = await result.json();
        showToast(
          failure.message || "Putusan belum terkonfirmasi. Muat ulang antrean.",
          "error",
        );
        setOpen(false);
        router.refresh();
        return;
      }
      setDone(true);
      setOpen(false);
      showToast(`Putusan ${ticket} berhasil dieksekusi.`, "success");
      router.refresh();
    } catch {
      showToast(
        "Koneksi putus. Periksa status tiket sebelum mencoba lagi.",
        "warning",
      );
    } finally {
      setBusy(false);
      setCode("");
    }
  }

  return (
    <div className="p-5 rounded-2xl bg-surface-container-lowest space-y-4">
      <h2 className="font-bold text-lg">Putusan Sengketa Resmi</h2>
      <div className="grid sm:grid-cols-2 gap-3">
        {(
          [
            ["REFUND_BUYER", "[Putuskan untuk Pembeli / FULL REFUND]", refund],
            [
              "RELEASE_SELLER",
              "[Putuskan untuk Penjual / RELEASE ESCROW]",
              release,
            ],
          ] as const
        ).map(([key, label, amount]) => (
          <button
            key={key}
            disabled={!ready || busy || done}
            aria-pressed={key === verdict}
            onClick={() => select(key)}
            className="p-3 text-sm border rounded-xl hover:underline aria-pressed:bg-primary aria-pressed:text-on-primary"
          >
            {label}
            <strong className="block mt-2">{amount}</strong>
          </button>
        ))}
      </div>
      <label className="block font-bold" htmlFor="notes">
        Alasan putusan (5 sampai 1.000 karakter)
      </label>
      <textarea
        disabled={!ready || busy || done}
        id="notes"
        rows={4}
        className="p-3 w-full rounded-xl border"
        value={notes}
        maxLength={1000}
        onChange={(event) => setNotes(event.target.value)}
      />
      <button
        className="bg-primary text-on-primary font-bold p-3 min-h-11 rounded-xl disabled:opacity-60 hover:underline"
        disabled={!verdict || notes.trim().length < 5 || done || busy}
        onClick={() => setOpen(true)}
      >
        Eksekusi Putusan &amp; Buka Otorisasi 2FA
      </button>
      <Modal
        isOpen={open}
        onClose={() => {
          if (!busy) {
            setOpen(false);
            setCode("");
          }
        }}
        title="Otorisasi 2FA Super Admin"
      >
        <p className="break-words">
          {ticket} ·{" "}
          {verdict === "REFUND_BUYER"
            ? `Kembalikan ${refund} ke pembeli`
            : `Cairkan ${release} ke penjual`}
        </p>
        <label className="block my-2" htmlFor="totp">
          Kode autentikator
        </label>
        <input
          id="totp"
          className="w-full p-3 rounded-xl border"
          autoComplete="one-time-code"
          inputMode="numeric"
          placeholder="6-digit TOTP"
          value={code}
          maxLength={6}
          onChange={(event) => setCode(event.target.value)}
        />
        <button
          className="mt-4 rounded-xl bg-primary text-on-primary p-3 font-bold disabled:opacity-60"
          disabled={busy || !/^\d{6}$/.test(code)}
          onClick={execute}
        >
          {busy ? "Memproses…" : "Otorisasi & Lepaskan"}
        </button>
      </Modal>
    </div>
  );
}
