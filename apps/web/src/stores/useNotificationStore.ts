import { create } from "zustand";

interface NotificationState {
  owner: string;
  notifications: {
    id: string;
    type: string;
    message: string;
    title: string;
    createdAt: string;
    link: string | null;
    isRead: boolean;
  }[];
  unread: number;
  status: "ready" | "loading" | "error";
  sync: (owner: string) => Promise<void>;
  mark: (id?: string) => Promise<void>;
}

let sequence = 0;
export const useNotificationStore = create<NotificationState>((set, get) => ({
  owner: "",
  notifications: [],
  unread: 0,
  status: "ready",
  async sync(owner) {
    const ticket = ++sequence;
    if (!owner || owner !== get().owner)
      set({ owner, notifications: [], unread: 0, status: "ready" });
    if (!owner) return;
    set({ status: "loading" });
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (owner !== data.owner) throw new Error();
      if (ticket === sequence)
        set({
          notifications: data.notifications,
          unread: data.unread,
          status: "ready",
        });
    } catch {
      if (ticket === sequence)
        set({ status: "error", notifications: [], unread: 0 });
    }
  },
  async mark(id) {
    const owner = get().owner;
    if (!owner) return;
    try {
      const res = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(id ? { id } : { all: true }),
      });
      if (!res.ok) throw new Error();
      if (owner === get().owner) await get().sync(owner);
    } catch {
      if (owner === get().owner) set({ status: "error" });
    }
  },
}));
