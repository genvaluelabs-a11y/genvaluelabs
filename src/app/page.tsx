import type { Metadata } from "next";
import { LabsLanding } from "@/components/sections/labs/LabsLanding";
import { LABS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "GenValue Labs | Custom AI solutions for operators",
  description: LABS.description,
  openGraph: {
    title: "GenValue Labs | AI solutions for product teams",
    description: LABS.description,
    type: "website",
  },
};

export default function Home() {
  return <LabsLanding />;
}