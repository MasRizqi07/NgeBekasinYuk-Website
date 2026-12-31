"use client";
import { useActionState } from "react";

export function Reply({
  action,
}: {
  action: (state: string, form: FormData) => Promise<string>;
}) {
  const [error, submit, pending] = useActionState(action, "");
  return (
    <form action={submit} className="space-y-3 pb-6">
      <label htmlFor="message" className="font-bold">
        Balas ke semua pihak
      </label>
      <textarea
        id="message"
        name="message"
        className="block bg-surface-container-lowest p-3 w-full rounded-xl border"
        maxLength={2000}
        rows={3}
        required
      />
      {error && <p role="alert">{error}</p>}
      <button
        disabled={pending}
        className="px-5 min-h-11 rounded-xl font-bold text-on-primary bg-primary hover:underline disabled:opacity-60"
      >
        {pending ? "Mengirim…" : "Kirim balasan"}
      </button>
    </form>
  );
}
