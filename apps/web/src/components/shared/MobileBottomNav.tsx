"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, PackageCheck, Plus, MessageSquare, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useChatStore } from "@/stores/useChatStore";

const items = [
  { label: "Beranda", href: "/", icon: Home, sections: ["/"] },
  { label: "Transaksi", href: "/orders", icon: PackageCheck, sections: ["/orders", "/payment", "/disputes"] },
  { label: "Jual", href: "/sell", icon: Plus, sections: ["/sell"] },
  { label: "Chat", href: "/chat", icon: MessageSquare, sections: ["/chat"] },
  { label: "Akun", href: "/profile", icon: User, sections: ["/profile", "/wallet", "/my-listings"] },
];

export function MobileBottomNav() {
  const pathname = usePathname();
  const unread = useChatStore((s) => s.getUnreadMessagesCount());

  return (
    <nav aria-label="Utama" className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-surface-border pb-safe">
      <div className="min-h-16 grid grid-cols-5 items-stretch gap-1 px-1">
        {items.map(({ label, href, icon: Icon, sections }) => {
          const current = sections.some(section => section === pathname || pathname.startsWith(section + "/"));
          const sell = href === "/sell";
          const count = href === "/chat" ? unread : 0;
          return (
            <Link
              key={href}
              href={href}
              aria-current={current ? "page" : undefined}
              aria-label={sell ? "Jual, pasang iklan gadget" : count ? `Chat, ${count} pesan belum dibaca` : undefined}
              className={cn(
                "flex flex-col gap-1 items-center justify-center py-1 min-h-11 rounded-xl text-xs tracking-tight hover:underline active:scale-95",
                current ? "font-bold text-brand-primary underline underline-offset-2" : "text-text-secondary",
                sell && "font-bold text-brand-accent"
              )}
            >
              <span className={cn("relative", sell && "bg-brand-accent text-white rounded-full p-2")}>
                <Icon aria-hidden="true" className={cn("size-5", current && "stroke-[2.5]")} />
                {count > 0 && (
                  <span aria-hidden="true" className="absolute -top-2 -right-3 min-w-5 px-1 rounded-full bg-brand-primary text-white text-xs font-bold">
                    {count > 99 ? "99+" : count}
                  </span>
                )}
              </span>
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
