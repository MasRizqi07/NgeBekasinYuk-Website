"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Bell, ChevronDown, FileText, LogOut, MessageSquare, Package, Plus,
  Search, Settings, Shield, ShoppingBag, User as UserIcon, Wallet,
} from "lucide-react";
import { useNotificationStore } from "@/stores/useNotificationStore";
import { useChatStore } from "@/stores/useChatStore";
import { useUserStore } from "@/stores/useUserStore";
import { ThemeToggle } from "./ThemeToggle";

const shortcuts = [
  { href: "/profile", label: "Profil Akun Saya", icon: UserIcon },
  { href: "/orders", label: "Pesanan Saya (Escrow)", icon: Package },
  { href: "/my-listings", label: "Kelola Iklan & Penjualan", icon: FileText },
  { href: "/wallet", label: "Dompet Saldo Escrow", icon: Wallet },
  { href: "/profile/verification", label: "Verifikasi Akun (e-KYC)", icon: Shield },
  { href: "/admin/dashboard", label: "Panel admin", icon: Settings },
];

const shortcutStyle = "flex min-h-11 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-surface-subtle hover:underline";
const iconStyle = "relative flex size-11 items-center justify-center rounded-xl text-text-secondary hover:text-on-surface hover:bg-surface-subtle active:scale-95 transition-colors";

function AccountMenu() {
  const { user, logout } = useUserStore();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: Event) {
      if (event.target instanceof Node && !menu.current?.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [open]);

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    router.replace("/login");
    router.refresh();
  };

  return (
    <div
      ref={menu}
      className="relative"
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          event.preventDefault();
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <button
        type="button"
        ref={trigger}
        onClick={() => setOpen(!open)}
        aria-label="Menu Akun"
        aria-expanded={open}
        aria-controls={open ? "account-menu" : undefined}
        className="flex min-w-11 min-h-11 items-center justify-center gap-1 p-1 rounded-xl hover:bg-surface-subtle active:scale-95 transition-colors"
      >
        <span className="size-9 rounded-xl overflow-hidden bg-brand-primary-soft border border-brand-primary/20 flex items-center justify-center text-brand-primary font-bold text-sm">
          {user.avatar ? (
            <Image src={user.avatar} alt="" width={36} height={36} className="object-cover size-full" />
          ) : (
            user.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || <UserIcon aria-hidden="true" />
          )}
        </span>
        <ChevronDown aria-hidden="true" className="size-4 text-text-muted hidden sm:block" />
      </button>

      {open && (
        <nav
          id="account-menu"
          aria-label="Akun"
          className="absolute right-0 top-full mt-2 w-72 max-w-[calc(100vw-1.5rem)] max-h-[calc(100dvh-10rem-env(safe-area-inset-bottom))] overflow-auto overscroll-contain bg-white rounded-2xl shadow-xl border border-surface-border p-2 z-50 text-on-surface"
        >
          <div className="px-3 py-2 border-b border-surface-border mb-1 wrap-anywhere">
            <p className="font-bold text-sm">{user.name}</p>
            <p className="text-xs text-text-muted">{user.email}</p>
            <p className="text-xs font-medium mt-1.5 text-text-secondary">
              {user.role === "ADMIN" ? "Admin" : user.role === "SELLER" ? "Penjual" : "Pembeli"}
              {" · "}{user.isKYCVerified ? "Terverifikasi" : "Belum verifikasi identitas"}
            </p>
          </div>
          {shortcuts.map(({ href, label, icon: Icon }) =>
            href === "/admin/dashboard" && user.role !== "ADMIN" ? null : (
              <Link key={href} href={href} onClick={() => setOpen(false)} className={shortcutStyle}>
                <Icon aria-hidden="true" className="size-4 shrink-0 text-brand-primary" />
                {label}
              </Link>
            )
          )}
          <button
            type="button"
            onClick={handleLogout}
            className={`${shortcutStyle} w-full text-brand-danger`}
          >
            <LogOut aria-hidden="true" className="size-4" />
            Keluar
          </button>
        </nav>
      )}
    </div>
  );
}

function CatalogSearch() {
  const router = useRouter();
  const params = useSearchParams();
  const pathname = usePathname();
  const query = pathname === "/search" ? params.get("q") ?? "" : "";

  return (
    <form
      action="/search"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        const value = new FormData(event.currentTarget).get("q")?.toString().trim() ?? "";
        router.push(value ? `/search?q=${encodeURIComponent(value)}` : "/search");
      }}
      className="flex items-center bg-surface-subtle rounded-xl border border-outline focus-within:ring-2 focus-within:ring-brand-primary"
    >
      <label htmlFor="catalog-query" className="pl-3 font-semibold text-sm text-on-surface">Cari</label>
      <input
        key={pathname + "?" + params.toString()}
        id="catalog-query"
        type="search"
        name="q"
        defaultValue={query}
        placeholder="iPhone, MacBook, GPU..."
        className="flex-1 min-w-0 h-11 px-2 bg-transparent text-on-surface placeholder:text-text-muted text-base lg:text-sm"
      />
      <button type="submit" aria-label="Cari gadget" className={iconStyle}>
        <Search aria-hidden="true" className="size-5" />
      </button>
    </form>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const unreadNotifs = useNotificationStore((s) => s.unread);
  const sync = useNotificationStore((s) => s.sync);
  const unreadChats = useChatStore((s) => s.getUnreadMessagesCount());
  const syncInbox = useChatStore((s) => s.syncInbox);
  const { user, isLoggedIn, authStatus, syncSession } = useUserStore();

  useEffect(() => {
    let active = true;
    async function hydrateAuthAndInbox() {
      await syncSession();
      if (active && useUserStore.getState().isLoggedIn) {
        await syncInbox();
      }
    }
    void hydrateAuthAndInbox();
    return () => {
      active = false;
    };
  }, [pathname, syncSession, syncInbox]);

  useEffect(() => {
    void sync(user.id);
  }, [sync, user.id, pathname]);

  return (
    <header className="relative lg:sticky lg:top-0 z-40 w-full bg-white border-b border-surface-border">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-3 focus:z-50 focus:bg-white focus:p-3">
        Lewati navigasi
      </a>
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 lg:py-0 lg:min-h-20 grid grid-cols-[1fr_auto] lg:grid-cols-[auto_1fr_auto] items-center gap-2 lg:gap-5">
        <Link href="/" className="inline-flex min-h-11 w-fit items-center gap-2 group" aria-label="Beranda NgeBekasinYuk">
          <Image src="/assets/logo/logo.png" alt="" width={40} height={40} className="hidden min-[400px]:block size-9 sm:size-10 rounded-xl object-cover" />
          <div className="flex flex-col">
            <span className="font-extrabold text-sm sm:text-lg text-on-surface tracking-tight group-hover:underline">
              NgeBekasin<span className="text-brand-primary">Yuk</span>
            </span>
            <span className="hidden sm:block text-xs text-text-muted">Jual beli gadget bekas</span>
          </div>
        </Link>
        <div className="col-span-2 row-start-2 lg:col-span-1 lg:row-start-1 lg:col-start-2 min-w-0">
          <Suspense fallback={<div className="h-11 rounded-xl bg-surface-subtle" role="status">Memuat pencarian…</div>}>
            <CatalogSearch />
          </Suspense>
        </div>
        <nav aria-label="Pintasan" className="flex items-center sm:gap-1 xl:gap-2 col-start-2 lg:col-start-3 row-start-1">
          <ThemeToggle />
          <Link href="/cart" aria-label="Keranjang" className={iconStyle}>
            <ShoppingBag aria-hidden="true" className="size-5" />
          </Link>
          {isLoggedIn && (
            <>
              <Link
                href="/notifications"
                aria-label={unreadNotifs ? `Pusat Notifikasi, ${unreadNotifs} belum dibaca` : "Pusat Notifikasi"}
                className={iconStyle}
              >
                <Bell aria-hidden="true" className="size-5" />
                {unreadNotifs > 0 && <Counter count={unreadNotifs} />}
              </Link>
              <Link
                href="/chat"
                aria-label={unreadChats ? `Pesan & Nego, ${unreadChats} belum dibaca` : "Pesan & Nego"}
                className={`${iconStyle} max-sm:hidden`}
              >
                <MessageSquare aria-hidden="true" className="size-5" />
                {unreadChats > 0 && <Counter count={unreadChats} />}
              </Link>
            </>
          )}
          <Link href="/sell" className="hidden sm:inline-flex items-center gap-1.5 bg-brand-accent hover:bg-brand-accent-hover text-white font-bold text-sm px-3 min-h-11 rounded-xl hover:underline active:scale-95">
            <Plus aria-hidden="true" className="size-4 stroke-3" />
            Jual Gadget
          </Link>
          {authStatus === "loading" ? (
            <span role="status" className="size-11 rounded-xl bg-surface-subtle"><span className="sr-only">Memuat akun…</span></span>
          ) : isLoggedIn ? (
            <AccountMenu key={pathname} />
          ) : (
            <>
              <Link href="/login" className="px-2.5 sm:px-3.5 min-h-11 rounded-xl bg-brand-primary text-white font-bold text-sm flex items-center justify-center hover:bg-brand-primary-hover hover:underline active:scale-95">
                Masuk
              </Link>
              <Link href="/register" className="hidden sm:inline-flex px-3.5 min-h-11 rounded-xl border border-outline bg-white text-on-surface font-bold text-sm items-center justify-center hover:bg-surface-subtle hover:underline active:scale-95">
                Daftar
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

function Counter({ count }: { count: number }) {
  return (
    <span aria-hidden="true" className="absolute top-0 right-0 min-w-5 h-5 px-1 rounded-full bg-brand-primary text-white text-xs font-bold flex items-center justify-center">
      {count > 99 ? "99+" : count}
    </span>
  );
}
