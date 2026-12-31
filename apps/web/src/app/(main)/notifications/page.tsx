"use client";

import { useState } from "react";
import Link from "next/link";
import { useNotificationStore } from "@/stores/useNotificationStore";
import { useUserStore } from "@/stores/useUserStore";

export default function NotificationsPage() {
  const { owner, status, notifications, unread, mark, sync } =
    useNotificationStore();
  const { user, authStatus } = useUserStore();
  const [filter, setFilter] = useState("Semua");
  const items = notifications.filter(
    (n) =>
      filter === "Semua" ||
      (filter === "Belum dibaca"
        ? !n.isRead
        : filter === "Transaksi"
          ? ["ORDER", "ESCROW", "DISPUTE", "PAYMENT"].includes(n.type)
          : n.type === "OFFER"),
  );
  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-8 space-y-5">
      <h1 className="text-2xl font-bold">Pusat notifikasi</h1>
      {authStatus === "unauthenticated" ? (
        <Link
          className="inline-flex items-center min-h-11 text-primary"
          href="/login?next=/notifications"
        >
          Masuk untuk melihat notifikasi
        </Link>
      ) : authStatus === "loading" ||
        owner !== user.id ||
        status === "loading" ? (
        <p role="status">Memuat notifikasi…</p>
      ) : status === "error" ? (
        <p role="alert">
          Notifikasi gagal diperbarui.{" "}
          <button
            className="text-primary underline"
            onClick={() => sync(user.id)}
          >
            Coba lagi
          </button>
        </p>
      ) : (
        <>
          <div className="flex flex-wrap gap-2 items-center justify-between text-sm">
            <span>
              {notifications.length} notifikasi terbaru · {unread} belum dibaca
            </span>
            <button
              className="text-primary font-semibold"
              disabled={!unread}
              onClick={() => mark()}
            >
              Tandai semua dibaca
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {["Semua", "Belum dibaca", "Transaksi", "Penawaran"].map(
              (label) => (
                <button
                  key={label}
                  aria-pressed={filter === label}
                  onClick={() => setFilter(label)}
                  className={`px-3 text-sm rounded-xl ${filter === label ? "bg-primary text-white font-bold" : "bg-surface-container"}`}
                >
                  {label}
                </button>
              ),
            )}
          </div>
          {!items.length && (
            <p role="status">Belum ada notifikasi untuk pilihan ini.</p>
          )}
          {items.map((item) => (
            <article
              key={item.id}
              className="p-5 bg-surface-card rounded-2xl border border-surface-border space-y-2"
            >
              <h2 className="font-bold">{item.title}</h2>
              <p className="text-xs text-text-muted">
                {item.isRead ? "Dibaca" : "Belum dibaca"} ·{" "}
                {new Date(item.createdAt).toLocaleString("id-ID")}
              </p>
              <p>{item.message}</p>
              <div className="flex flex-wrap gap-3 text-sm font-semibold text-primary">
                {item.link && (
                  <Link
                    className="inline-flex items-center min-h-11"
                    href={item.link}
                  >
                    Buka rincian
                  </Link>
                )}
                {!item.isRead && (
                  <button onClick={() => mark(item.id)}>Tandai dibaca</button>
                )}
              </div>
            </article>
          ))}
        </>
      )}
    </div>
  );
}
