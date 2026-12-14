import type { Metadata } from "next";

export const metadata: Metadata = { title: "Zgłoś miejsce – Zjem to" };

export default function ReportPage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Zgłoś wyrzucone jedzenie</h1>
      <p className="text-zinc-600">
        Formularz w przygotowaniu. Pobierzemy Twoją lokalizację i czas, a zdjęcie, rodzaj jedzenia i
        komentarz będą opcjonalne.
      </p>
    </div>
  );
}
