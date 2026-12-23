import type { Metadata, Viewport } from "next";
import { PortalProvider } from "@/components/portal/PortalContext";
import PortalThemeRoot from "@/components/portal/PortalThemeRoot";

// La fuente (Plus Jakarta Sans) ya se carga una sola vez en src/app/layout.tsx
// y la variable --font-jakarta se hereda desde el <body>. No volver a declararla
// aquí con otras opciones: Turbopack falla al resolver la misma fuente con
// configuraciones distintas.

export const metadata: Metadata = {
  title: "Asamblea · Parque de las Flores",
  description: "Portal de residentes — Agrupación Residencial El Parque de las Flores",
  icons: { apple: "/apple-touch-icon.png" },
};

export const viewport: Viewport = { themeColor: "#151c27" };

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-sans antialiased">
      <PortalProvider>
        <PortalThemeRoot>{children}</PortalThemeRoot>
      </PortalProvider>
    </div>
  );
}