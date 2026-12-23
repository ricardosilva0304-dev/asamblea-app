"use client";
import { useState } from "react";
import AccesoAdmin from "@/components/AccesoAdmin";
import AdminAsamblea from "@/components/asamblea/AdminAsamblea";
import Invitados from "@/components/Invitados";
import Sidebar from "@/components/Sidebar";
import MobileTopBar from "@/components/MobileTopBar";
import { supabase } from "@/lib/supabase";
import { useConfigGlobal } from "@/lib/useConfigGlobal";
import { nombreCorto } from "@/lib/utils";

function Panel() {
  const [tab, setTab] = useState("asamblea");
  const [abierto, setAbierto] = useState(false);
  const { config } = useConfigGlobal();
  const elegir = (t: string) => {
    if (t === "proyector") window.open("/proyector", "_blank");
    else setTab(t);
    setAbierto(false);
  };
  const salir = async () => {
    if (!confirm("¿Deseas cerrar sesión?")) return;
    await supabase.auth.signOut(); location.reload();
  };
  return (
    <div className="flex h-dvh bg-[#F8FAFC] overflow-hidden font-sans text-slate-900">
      <Sidebar activeTab={tab} setActiveTab={elegir} isOpen={abierto} setIsOpen={setAbierto} onLogout={salir} role="admin" colorAcento={config.colorAcento} />
      <main className="flex-1 overflow-y-auto relative scroll-smooth flex flex-col min-w-0">
        <MobileTopBar nombre={nombreCorto(config.nombreConjunto) || "Asamblea"} colorAcento={config.colorAcento} onOpenMenu={() => setAbierto(true)} />
        <div className="flex-1 w-full p-3 sm:p-5 md:p-8">
          {tab === "asamblea" ? <AdminAsamblea /> : <Invitados />}
        </div>
      </main>
    </div>
  );
}

export default function Admin() {
  return <AccesoAdmin><Panel /></AccesoAdmin>;
}
