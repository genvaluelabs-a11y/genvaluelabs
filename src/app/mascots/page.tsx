import type { Metadata } from "next";
import { LabsMascots } from "@/components/layout/LabsMascots";
import { LABS_MASCOTS } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Mascot Preview | GenValue Labs",
  robots: { index: false, follow: false },
};

export default function MascotsPreviewPage() {
  return (
    <section className="bg-[#04050A] px-6 pt-36 pb-24 text-[#FFF5EB] sm:pt-44">
      <div className="mx-auto max-w-6xl">
        <p className="font-mono text-xs tracking-[0.18em] text-[#EACDC2]/55 uppercase">
          Lottie preview · /animations/mascots
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold sm:text-5xl">NOVA, FORGE &amp; SENTRY</h1>
        <p className="mt-4 max-w-2xl text-sm text-[#EACDC2]/75 sm:text-base">
          Hover each mascot to play its <code className="font-mono">hoverIn</code> and{" "}
          <code className="font-mono">hoverLoop</code> segments. With reduced motion enabled they hold their rest pose.
        </p>

        <LabsMascots variant="showcase" className="mt-16 sm:mt-24" />

        <dl className="mt-16 grid gap-6 border-t border-[#FFF5EB]/15 pt-8 font-mono text-xs tracking-[0.12em] uppercase sm:grid-cols-3">
          {LABS_MASCOTS.characters.map((mascot) => (
            <div key={mascot.id}>
              <dt className="font-semibold text-[#FFF5EB]">{mascot.name}</dt>
              <dd className="mt-2 text-[#EACDC2]/55">{mascot.role}</dd>
              <dd className="mt-1 normal-case text-[#EACDC2]/55">{mascot.animation}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
