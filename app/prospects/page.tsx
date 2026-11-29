import type { Metadata } from "next";
import ProspectsApp from "./ProspectsApp";

export const metadata: Metadata = {
  title: "Prospects — Selfie Berry",
  description: "Suivi des prospects : pipeline, relances, devis.",
  robots: { index: false, follow: false },
};

export default function ProspectsPage() {
  return <ProspectsApp />;
}
