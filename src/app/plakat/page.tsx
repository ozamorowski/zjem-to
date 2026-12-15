import type { Metadata } from "next";
import { Poster } from "./Poster";

export const metadata: Metadata = { title: "Plakat do druku", robots: { index: false } };

export default function PosterPage() {
  return <Poster />;
}
