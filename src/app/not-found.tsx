import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
      <div className="text-6xl">🐾</div>
      <h1 className="text-2xl font-bold">Nie ma takiej strony</h1>
      <p className="text-zinc-600">Ktoś chyba to zjadł.</p>
      <Link href="/" className="rounded-full bg-emerald-600 px-5 py-2 font-medium text-white">
        Wróć do mapy
      </Link>
    </div>
  );
}
