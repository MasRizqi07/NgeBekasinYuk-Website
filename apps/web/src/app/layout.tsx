import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import { ClientErrorHandler } from "@/components/shared/ClientErrorHandler";
import { ThemeProvider } from "@/components/theme-provider";
import { ToastProvider } from "@/components/ui/Toast";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0F6FFF",
};

export const metadata: Metadata = {
  title: "NgeBekasinYuk | Jual beli gadget bekas",
  description:
    "Bandingkan harga dan kondisi gadget bekas, ajukan tawaran, dan pelajari alur rekening bersama.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-surface font-sans text-on-surface transition-colors duration-300" suppressHydrationWarning>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <ToastProvider>
            <ClientErrorHandler />
            {children}
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
