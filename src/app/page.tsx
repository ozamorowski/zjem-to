import Link from "next/link";
import { MapView } from "@/components/map/MapView";

export default function Home() {
  return (
    <div className="flex flex-col gap-5">
      <section>
        <h1 className="text-2xl font-bold">Gdzie pod blokami leży jedzenie?</h1>
        <p className="mt-2 text-zinc-600">
          Wyrzucone jedzenie szkodzi psom i przyciąga lisy oraz dziki. Zgłaszaj takie miejsca –
          razem zobaczymy, gdzie problem wraca najczęściej.
        </p>
      </section>
      <MapView />
      <Link
        href="/zglos"
        className="sticky bottom-4 z-[1001] self-center rounded-full bg-emerald-600 px-6 py-3 font-semibold text-white shadow-lg hover:bg-emerald-700"
      >
        + Zgłoś miejsce
      </Link>
    </div>
  );
}
