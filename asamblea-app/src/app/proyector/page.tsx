"use client";
import { useCallback, useEffect, useState } from "react";
import AccesoAdmin from "@/components/AccesoAdmin";
import MarcoOscuro from "@/components/MarcoOscuro";
import { supabase } from "@/lib/supabase";
import { useEnVivo } from "@/lib/enVivo";
import { fmtPct, veredicto, type PanelAdmin } from "@/lib/asamblea";

function Pantalla() {
  const [panel, setPanel] = useState<PanelAdmin | null>(null);
  const [titulo, setTitulo] = useState("");
  const [hora, setHora] = useState("");
  const cargar = useCallback(async () => {
    const { data: a } = await supabase.from("asambleas").select("id, titulo").in("estado", ["EN_CURSO", "CONVOCADA"]).order("estado", { ascending: false }).limit(1);
    if (!a?.[0]) { setPanel(null); return; }
    setTitulo(a[0].titulo);
    const { data } = await supabase.rpc("admin_asamblea_panel", { p_asm: a[0].id, p_con_unidades: false });
    if (data) setPanel(data as PanelAdmin);
  }, []);
  useEnVivo(cargar);
  useEffect(() => {
    cargar();
    const s = setInterval(cargar, 8000);
    const r = setInterval(() => setHora(new Date().toLocaleTimeString("es-CO", { timeZone: "America/Bogota", hour: "numeric", minute: "2-digit" })), 1000);
    return () => { clearInterval(s); clearInterval(r); };
  }, [cargar]);

  const abierta = panel?.votaciones.find(v => v.estado === "ABIERTA");
  const cerrada = panel?.votaciones.filter(v => v.estado === "CERRADA").sort((a, b) => String(b.cerrada_en).localeCompare(String(a.cerrada_en)))[0];
  const v = abierta ?? cerrada;
  const q = panel?.quorum;

  return (
    <MarcoOscuro>
      <header className="flex justify-between gap-4 text-xl sm:text-3xl font-black"><h1>{panel ? titulo : "Sin asamblea activa"}</h1><span>{hora}</span></header>
      {q && (
        <section>
          <p className="text-5xl sm:text-8xl font-black">{fmtPct(q.pct)}</p>
          <p className={`text-lg sm:text-2xl font-bold ${q.cumple ? "text-[color:var(--accent)]" : "text-amber-400"}`}>
            {q.cumple ? "Hay quórum" : "Sin quórum"} · {q.unidades_presentes} de {q.total_unidades} unidades · requerido {fmtPct(q.requerido)}
          </p>
        </section>
      )}
      {v && (
        <section className="space-y-4">
          <h2 className="text-2xl sm:text-5xl font-black">{v.titulo}</h2>
          {v.estado === "ABIERTA" ? (
            <p className="text-xl sm:text-3xl text-[color:var(--accent)] font-bold">Votación abierta: {v.votaron_ids.length} unidades han votado</p>
          ) : (
            <>
              <p className="text-2xl sm:text-4xl font-black text-[color:var(--accent)]">{veredicto(v.resultados)?.texto}</p>
              {v.resultados.opciones.map(o => (
                <div key={o.id}>
                  <div className="flex justify-between gap-3 text-lg sm:text-2xl font-bold"><span>{o.texto}</span><span>{fmtPct(o.pct_base)} · {o.votos} votos</span></div>
                  <div className="h-4 rounded-full bg-white/10"><div className="h-4 rounded-full bg-[color:var(--accent)]" style={{ width: `${Math.min(100, o.pct_base)}%` }} /></div>
                </div>
              ))}
            </>
          )}
        </section>
      )}
    </MarcoOscuro>
  );
}

export default function Proyector() {
  return <AccesoAdmin><Pantalla /></AccesoAdmin>;
}
