import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { Header } from "@/components/Header";
import { IS_DEMO, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} – zgłoś wyrzucone jedzenie`, template: `%s – ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: { type: "website", locale: "pl_PL", siteName: SITE_NAME, description: SITE_DESCRIPTION },
  appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: "default" },
};

export const viewport: Viewport = { themeColor: "#059669" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pl" className={`${geistSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-zinc-50 text-zinc-900 print:bg-white">
        <div className="print:hidden">
          {IS_DEMO && (
            <div className="bg-amber-100 px-4 py-1.5 text-center text-xs text-amber-900">
              <strong>Tryb demo:</strong> dane przykładowe, nowe zgłoszenia znikają po restarcie serwera.
            </div>
          )}
          <Header />
        </div>
        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-6 print:max-w-none print:p-0">{children}</main>
        <footer className="py-4 text-center text-xs text-zinc-500 print:hidden">
          Zjem to · aplikacja obywatelska · dane publiczne ·{" "}
          <a href="/o-projekcie" className="underline">o projekcie</a> ·{" "}
          <a href="/plakat" className="underline">plakat</a>
        </footer>
      </body>
    </html>
  );
}
