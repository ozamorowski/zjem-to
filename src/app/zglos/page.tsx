import type { Metadata } from "next";
import { ReportFormClient } from "@/components/report/ReportFormClient";

export const metadata: Metadata = { title: "Zgłoś miejsce – Zjem to" };

export default function ReportPage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Zgłoś wyrzucone jedzenie</h1>
      <ReportFormClient />
    </div>
  );
}
