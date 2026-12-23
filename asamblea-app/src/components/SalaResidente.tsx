"use client";
import { Landmark, LogOut } from "lucide-react";
import { usePortal } from "./portal/PortalContext";
import PortalAsamblea from "./portal/PortalAsamblea";
import PortalRail from "./portal/PortalRail";

/** Misma estructura del portal de residentes: menú lateral en PC, barras en celular. */
export default function SalaResidente() {
  const { residente, logout, tema, colorAcento } = usePortal();
  if (!residente) return null;
  const unidad = `T${residente.torre.slice(-1)}-${residente.apartamento}`;
  const salir = () => { if (confirm("¿Cerrar sesión?")) logout(); };
  return (
    <div data-portal-theme={tema} style={{ ["--portal-accent" as string]: colorAcento }} className="flex h-[100dvh] bg-[var(--portal-bg)] overflow-hidden">
      <div className="hidden md:flex shrink-0">
        <PortalRail items={[{ id: "asamblea", label: "Asamblea", title: "Asamblea", icon: <Landmark /> }]} activeTab="asamblea" onSelect={() => {}} onLogout={salir} acento={colorAcento} unidad={unidad} notificaciones={null} />
      </div>
      <div className="flex-1 min-w-0 min-h-0 flex flex-col">
        <header className="md:hidden shrink-0 flex items-center justify-between gap-3 bg-black px-4 py-3 text-white">
          <p className="truncate text-sm font-black">Asamblea · {unidad}</p>
          <button onClick={salir} className="flex shrink-0 items-center gap-1.5 text-sm font-bold" style={{ color: colorAcento }}><LogOut size={18} /> Salir</button>
        </header>
        <main className="flex-1 min-h-0 overflow-y-auto">
          <div className="p-3 sm:p-5 md:p-6 max-w-3xl md:max-w-none w-full mx-auto pb-8"><PortalAsamblea /></div>
        </main>
      </div>
    </div>
  );
}
