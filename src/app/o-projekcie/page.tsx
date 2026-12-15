import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "O projekcie" };

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-lg font-bold">{title}</h2>
      <div className="flex flex-col gap-2 text-zinc-700">{children}</div>
    </section>
  );
}

export default function AboutPage() {
  return (
    <article className="mx-auto flex max-w-2xl flex-col gap-6">
      <h1 className="text-2xl font-bold">O projekcie</h1>

      <Section title="Po co to jest?">
        <p>
          Pod blokami regularnie pojawia się wyrzucone jedzenie: chleb, kości, resztki obiadu. Psy na spacerze próbują
          to zjeść, a to dla nich realne zagrożenie (kości, pleśń, przyprawy, cebula, czekolada). Jedzenie przyciąga też
          lisy, dziki i szczury.
        </p>
        <p>
          Zjem to zbiera zgłoszenia mieszkańców na jednej mapie. Dzięki temu widać, gdzie problem powtarza się
          najczęściej, i można zareagować: porozmawiać z sąsiadami, powiesić informację, zgłosić sprawę zarządcy
          budynku lub straży miejskiej.
        </p>
      </Section>

      <Section title="Jak zgłosić?">
        <ol className="list-decimal space-y-1 pl-5">
          <li>Otwórz <Link href="/zglos" className="text-emerald-700 underline">formularz zgłoszenia</Link> na miejscu.</li>
          <li>Zezwól na lokalizację albo postaw pinezkę na mapie.</li>
          <li>Opcjonalnie dodaj zdjęcie, rodzaj jedzenia i komentarz.</li>
          <li>Wyślij. Gotowe, bez logowania.</li>
        </ol>
        <p>Wskazówka: dodaj stronę do ekranu głównego telefonu, będzie działać jak aplikacja.</p>
      </Section>

      <Section title="Prywatność">
        <ul className="list-disc space-y-1 pl-5">
          <li>Wszystkie zgłoszenia (miejsce, czas, zdjęcie, komentarz) są <strong>publiczne</strong>.</li>
          <li>Nie zbieramy imion, e-maili ani kont. Nie używamy ciasteczek reklamowych.</li>
          <li>
            Twój adres IP zapisujemy tylko w formie zaszyfrowanego skrótu (hash), żeby ograniczyć spam. Nie da się z niego
            odczytać adresu.
          </li>
          <li>
            <strong>Nie fotografuj ludzi, twarzy, tablic rejestracyjnych ani okien mieszkań.</strong> Zdjęcie ma pokazywać
            jedzenie.
          </li>
          <li>Nie wpisuj w komentarzu nazwisk ani numerów mieszkań. Takie zgłoszenia usuwamy.</li>
        </ul>
      </Section>

      <Section title="Czego nie robić">
        <p>
          Aplikacja służy do monitorowania problemu, nie do szukania winnych na własną rękę. Jeśli wiesz, kto
          regularnie wyrzuca jedzenie, porozmawiaj spokojnie albo zgłoś sprawę zarządcy lub straży miejskiej.
        </p>
      </Section>
    </article>
  );
}
