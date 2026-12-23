"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";

export function Poster() {
  const [qr, setQr] = useState<string | null>(null);
  const [url, setUrl] = useState("");

  useEffect(() => {
    const target = `${window.location.origin}/zglos`;
    QRCode.toString(target, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#18181b" } }).then(
      (svg) => {
        setUrl(target.replace(/^https?:\/\//, ""));
        setQr(svg);
      },
    );
  }, []);

  return (
    <div className="flex flex-col items-center gap-4">
      <button
        onClick={() => window.print()}
        className="rounded-full bg-emerald-600 px-6 py-3 font-semibold text-white shadow hover:bg-emerald-700 print:hidden"
      >
        🖨️ Drukuj plakat (A4)
      </button>

      <div className="poster flex aspect-[210/297] w-full max-w-[600px] flex-col items-center justify-between rounded-xl border-8 border-emerald-600 bg-white p-[6%] text-center shadow print:max-w-none print:rounded-none print:shadow-none">
        <div className="flex flex-col items-center gap-[0.5em]" style={{ fontSize: "min(4.5vw, 27px)" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/icon-512.png" alt="" className="h-[3.5em] w-[3.5em]" />
          <h1 className="text-[2.2em] font-extrabold leading-tight text-emerald-700">Nie wyrzucaj jedzenia pod blokiem!</h1>
          <p className="text-[1em] leading-snug text-zinc-700">
            Psy zjadają je na spacerach i chorują. Resztki przyciągają lisy, dziki i szczury.
          </p>
        </div>

        <div className="flex flex-col items-center gap-3">
          <p className="text-[min(4vw,22px)] font-bold">Widzisz jedzenie na trawniku? Zgłoś je:</p>
          <div
            className="aspect-square w-[min(55vw,280px)] print:w-[90mm]"
            dangerouslySetInnerHTML={qr ? { __html: qr } : undefined}
          />
          <p className="font-mono text-[min(3.5vw,18px)] text-zinc-600">{url}</p>
        </div>

        <p className="text-[min(3vw,15px)] text-zinc-500">Zjem to · obywatelska mapa · bez logowania</p>
      </div>

      <style>{`@media print { @page { size: A4; margin: 0 } .poster { width: 210mm; height: 297mm; border-width: 6mm; font-size: 16pt } }`}</style>
    </div>
  );
}
