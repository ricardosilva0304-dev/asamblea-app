"use client";
import { useConfigGlobal } from "@/lib/useConfigGlobal";
import { hexToRgba } from "@/lib/utils";
import { LoginCorner } from "@/components/ui/BrandDecor";

/** Fondo y acento de las pantallas de acceso, para invitado y proyector. */
export default function MarcoOscuro({ children }: { children: React.ReactNode }) {
  const acento = useConfigGlobal().config.colorAcento;
  return (
    <main className="relative min-h-dvh w-full overflow-hidden bg-[#0a0905] text-white font-sans p-4 sm:p-10"
      style={{ ["--accent" as string]: acento, backgroundImage: `radial-gradient(60% 42% at 50% 0%, ${hexToRgba(acento, 0.16)}, transparent 72%)` }}>
      <LoginCorner color={acento} className="absolute top-0 left-0 w-[220px] sm:w-[360px] h-auto opacity-60 pointer-events-none" />
      <LoginCorner color={acento} className="absolute bottom-0 right-0 w-[220px] sm:w-[360px] h-auto opacity-60 rotate-180 pointer-events-none" />
      <div className="relative z-10 space-y-8">{children}</div>
    </main>
  );
}
