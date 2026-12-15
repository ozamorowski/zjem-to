import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { Header } from "@/components/Header";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  title: "Zjem to – zgłoś wyrzucone jedzenie",
  description:
    "Obywatelska mapa miejsc, gdzie pod blokami wyrzucane jest jedzenie. Chronimy psy, nie dokarmiamy lisów i dzików.",
};

export const viewport: Viewport = { themeColor: "#059669" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pl" className={`${geistSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-zinc-50 text-zinc-900">
        <Header />
        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-6">{children}</main>
        <footer className="py-4 text-center text-xs text-zinc-500">
          Zjem to · aplikacja obywatelska · dane publiczne
        </footer>
      </body>
    </html>
  );
}
