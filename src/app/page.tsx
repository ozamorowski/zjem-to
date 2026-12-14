import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col gap-6">
      <section>
        <h1 className="text-2xl font-bold">Gdzie pod blokami leży jedzenie?</h1>
        <p className="mt-2 text-zinc-600">
          Wyrzucone jedzenie szkodzi psom i przyciąga lisy oraz dziki. Zgłaszaj takie miejsca –
          razem zobaczymy, gdzie problem wraca najczęściej.
        </p>
      </section>
      <div className="flex h-80 items-center justify-center rounded-xl border-2 border-dashed border-zinc-300 bg-white text-zinc-400">
        Mapa zgłoszeń – wkrótce
      </div>
      <Link
        href="/zglos"
        className="self-center rounded-full bg-emerald-600 px-6 py-3 font-semibold text-white shadow hover:bg-emerald-700"
      >
        Zgłoś miejsce
      </Link>
    </div>
  );
}
