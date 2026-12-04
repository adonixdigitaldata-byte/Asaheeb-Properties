import type { Metadata } from "next";
import EoiLandingClient from "./EoiLandingClient";

export const metadata: Metadata = {
  title: "Expression of Interest (EOI) — Asaheeb Real Estate",
  description:
    "Register your Expression of Interest with Asaheeb Real Estate for exclusive Saudi real estate investment and residential opportunities.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function EoiLandingPage() {
  return <EoiLandingClient />;
}
