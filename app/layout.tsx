import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import Link from "next/link";
import ChatBot from "./_components/ChatBot";
import { ChatProductProvider } from "./_components/ChatProductContext";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz", "SOFT", "WONK"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "JAI FURNITURES",
  description:
    " GET THE FURNITURES YOU LIKE",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-cream text-walnut">
        <ChatProductProvider>
          <header className="border-b border-sand bg-cream-soft">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
              <Link href="/" className="font-display text-xl font-semibold tracking-tight">
                JAI FURNITURES
              </Link>
              <nav className="flex items-center gap-6 text-sm font-medium text-walnut-soft">
                <Link href="/catalog" className="hover:text-clay transition-colors">
                  Catalog
                </Link>
              </nav>
            </div>
          </header>
          <main className="flex-1">{children}</main>
          <ChatBot />
          <footer className="border-t border-sand bg-cream-soft">
            <div className="mx-auto max-w-6xl px-6 py-6 text-xs text-walnut-soft">
              © {new Date().getFullYear()} JAI &amp; Co. — Furniture, made personal.
            </div>
          </footer>
        </ChatProductProvider>
      </body>
    </html>
  );
}
