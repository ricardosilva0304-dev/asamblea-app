"use client";
import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useEnVivo } from "@/lib/enVivo";
import type { UnidadAdmin } from "@/lib/asamblea";

interface Invitado { id: number; nombre: string; entidad: string | null; codigo: string; unidades: number[]; activo: boolean }

export default function Invitados() {
  const [asambleas, setAsambleas] = useState<{ id: number; titulo: string }[]>([]);
  const [asm, setAsm] = useState<number | null>(null);
  const [unidades, setUnidades] = useState<UnidadAdmin[]>([]);
  const [lista, setLista] = useState<Invitado[]>([]);
  const [nombre, setNombre] = useState("");
  const [entidad, setEntidad] = useState("");
  const [sel, setSel] = useState<number[]>([]);

  const cargar = useCallback(async () => {
    const { data } = await supabase.from("asambleas").select("id, titulo").in("estado", ["BORRADOR", "CONVOCADA", "EN_CURSO"]).order("fecha_inicio", { ascending: false });
    setAsambleas(data || []);
    const id = asm ?? data?.[0]?.id ?? null;
    if (id !== asm) setAsm(id);
    if (!id) return;
    const [p, i] = await Promise.all([
      supabase.rpc("admin_asamblea_panel", { p_asm: id, p_con_unidades: true }),
      supabase.from("asamblea_invitados").select("*").eq("asamblea_id", id).order("id"),
    ]);
    setUnidades((p.data?.unidades as UnidadAdmin[]) || []);
    setLista((i.data as Invitado[]) || []);
  }, [asm]);
  useEffect(() => { cargar(); }, [cargar]);
  useEnVivo(cargar);

  if (!asambleas.length) return null;
  const etiqueta = (id: number) => unidades.find(u => u.id === id)?.unidad ?? id;
  const libres = unidades.filter(u => !u.poder_a && !u.poder_externo);
  const campo = "h-11 rounded-xl border border-slate-300 px-3 text-sm";

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 text-slate-900">
      <h2 className="text-lg font-black">Usuarios temporales</h2>
      <p className="text-sm text-slate-500">Para representantes externos (un banco, un apoderado que no es residente). Votan solo por las unidades que les asignes y solo en esta asamblea.</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <select className={campo} value={asm ?? ""} onChange={e => { setAsm(Number(e.target.value)); setSel([]); }}>
          {asambleas.map(a => <option key={a.id} value={a.id}>{a.titulo}</option>)}
        </select>
        <input className={campo} placeholder="Nombre de la persona" value={nombre} onChange={e => setNombre(e.target.value)} />
        <input className={campo} placeholder="Entidad (opcional)" value={entidad} onChange={e => setEntidad(e.target.value)} />
      </div>
      <div className="mt-2 flex max-h-36 flex-wrap gap-1.5 overflow-auto">
        {libres.map(u => (
          <button key={u.id} onClick={() => setSel(sel.includes(u.id) ? sel.filter(x => x !== u.id) : [...sel, u.id])}
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold ${sel.includes(u.id) ? "bg-slate-900 text-white" : "border-slate-300"}`}>{u.unidad}</button>
        ))}
      </div>
      <button className="mt-3 h-11 rounded-xl bg-slate-900 px-5 text-sm font-bold text-white" onClick={async () => {
        const { data, error } = await supabase.rpc("admin_invitado_crear", { p_asm: asm, p_nombre: nombre, p_entidad: entidad || null, p_unidades: sel });
        if (error) return alert(error.message);
        alert(`Código de acceso: ${data}`); setNombre(""); setEntidad(""); setSel([]); cargar();
      }}>Crear usuario temporal</button>
      <ul className="mt-3 divide-y divide-slate-100 text-sm">
        {lista.map(i => (
          <li key={i.id} className="flex flex-wrap items-center gap-2 py-2">
            <b>{i.nombre}</b><span className="text-slate-500">{i.entidad}</span>
            <span className="flex-1">{i.unidades.map(etiqueta).join(", ")}</span>
            {i.activo ? <><code className="rounded bg-slate-100 px-2 py-1 font-bold">{i.codigo}</code>
              <button className="text-red-600 font-bold" onClick={async () => {
                if (!confirm("¿Anular este acceso?")) return;
                const { error } = await supabase.rpc("admin_invitado_anular", { p_id: i.id });
                if (error) alert(error.message); cargar();
              }}>Anular</button></> : <span className="text-slate-400">Anulado</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
