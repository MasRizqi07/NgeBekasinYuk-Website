"use client";
import { useState } from "react";

const steps = [
  [
    "Dokumen contoh",
    "Pada proses verifikasi, petugas perlu membaca nama dan nomor identitas dengan jelas.",
  ],
  [
    "Pemeriksaan wajah",
    "Petugas akan membandingkan wajah pemilik akun dengan foto identitas.",
  ],
  [
    "Tinjau data",
    "Periksa kembali kecocokan nama dan foto sebelum mengirim permohonan.",
  ],
  [
    "Simulasi selesai",
    "Status akun tetap sama. Simulasi ini tidak mengambil gambar atau menyimpan data identitas.",
  ],
];

export function DemoVerification() {
  const [step, setStep] = useState(0);
  return (
    <section className="p-6 rounded-2xl bg-surface-card border border-surface-border space-y-4">
      <h2 className="font-bold text-xl">Simulasi e-KYC</h2>
      <p className="text-sm text-text-secondary">
        Latihan tanpa kamera dan dokumen asli.
      </p>
      <progress
        aria-label="Tahap simulasi"
        value={step + 1}
        max={steps.length}
        className="w-full accent-primary"
      />
      <div aria-live="polite">
        <h3 className="font-semibold">{steps[step][0]}</h3>
        <p>{steps[step][1]}</p>
      </div>
      <div className="flex gap-3 flex-wrap">
        {step > 0 && <button onClick={() => setStep(step - 1)}>Kembali</button>}
        <button
          className="px-4 rounded-xl font-semibold bg-primary text-white"
          onClick={() => setStep((step + 1) % steps.length)}
        >
          {
            [
              "Lihat pemeriksaan wajah",
              "Tinjau data contoh",
              "Selesaikan simulasi",
              "Ulangi simulasi",
            ][step]
          }
        </button>
      </div>
    </section>
  );
}
