"use client";

import dynamic from "next/dynamic";

// Formularz zależy od czasu i GPS przeglądarki, więc renderujemy go tylko po stronie klienta.
export const ReportFormClient = dynamic(() => import("./ReportForm").then((m) => m.ReportForm), {
  ssr: false,
  loading: () => <div className="h-96 w-full animate-pulse rounded-xl bg-zinc-200" />,
});
