import Link from "next/link";

export function Header() {
  return (
    <header className="sticky top-0 z-[1100] border-b border-black/10 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-bold text-emerald-700">
          🐕 Zjem to
        </Link>
        <div className="flex gap-4 text-sm font-medium">
          <Link href="/" className="hover:underline">Mapa</Link>
          <Link href="/zglos" className="rounded-full bg-emerald-600 px-3 py-1 text-white hover:bg-emerald-700">
            Zgłoś
          </Link>
        </div>
      </nav>
    </header>
  );
}
