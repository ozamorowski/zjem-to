import type { NewReport, Report } from "@/lib/reports";

export type AdminReport = Report & { hidden: boolean; flags: number };
export type LimitKind = "report" | "flag";

export interface Store {
  /** Publiczne: bez ukrytych. */
  list(days?: number): Promise<Report[]>;
  /** Panel admina: wszystkie, najpierw oflagowane. */
  listAdmin(): Promise<AdminReport[]>;
  /** false = przekroczony limit. */
  takeLimit(kind: LimitKind, ipHash: string): Promise<boolean>;
  create(r: NewReport, photo: File | null): Promise<Report>;
  flag(id: string): Promise<void>;
  setHidden(id: string, hidden: boolean): Promise<void>;
  remove(id: string): Promise<void>;
}

export const LIMITS: Record<LimitKind, { max: number; windowMs: number }> = {
  report: { max: 5, windowMs: 10 * 60 * 1000 },
  flag: { max: 10, windowMs: 10 * 60 * 1000 },
};
export const AUTO_HIDE_FLAGS = 3;
