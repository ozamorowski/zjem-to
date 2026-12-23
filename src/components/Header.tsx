/* eslint-disable @next/next/no-img-element */
import Link from "next/link";

export function Header() {
  return (
    <header className="sticky top-0 z-[1100] border-b border-black/10 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold text-emerald-700">
          <img src="/icons/icon-192.png" alt="" className="h-7 w-7 rounded-md" /> Zjem to
        </Link>
        <div className="flex gap-4 text-sm font-medium">
          <Link href="/" className="self-center hover:underline">Mapa</Link>
          <Link href="/o-projekcie" className="self-center hover:underline">O projekcie</Link>
          <Link href="/zglos" className="rounded-full bg-emerald-600 px-3 py-1 text-white hover:bg-emerald-700">
            Zgłoś
          </Link>
        </div>
      </nav>
    </header>
  );
}
