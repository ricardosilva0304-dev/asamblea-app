"use client";
import { useCallback, useEffect, useState } from "react";
import MarcoOscuro from "@/components/MarcoOscuro";
import { supabase } from "@/lib/supabase";
import { useEnVivo } from "@/lib/enVivo";

interface Estado {
  ok: boolean; mensaje?: string; nombre: string; entidad: string | null; titulo: string; estado: string;
  unidades: { id: number; unidad: string }[];
  votacion: null | { id: number; titulo: string; descripcion: string | null; max: number; opciones: { id: number; texto: string }[]; votadas: number[] };
}

export default function Invitado() {
  const [codigo, setCodigo] = useState("");
  const [activo, setActivo] = useState("");
  const [e, setE] = useState<Estado | null>(null);
  const [sel, setSel] = useState<number[]>([]);
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  const cargar = useCallback(async () => {
    if (!activo) return;
    const { data, error } = await supabase.rpc("invitado_estado", { p_codigo: activo });
    if (error) return setError("No hay conexión. Reintentando…");
    if (!data.ok) { setError(data.mensaje); setE(null); return; }
    setError(""); setE(data);
  }, [activo]);
  useEnVivo(cargar);
  useEffect(() => { cargar(); const t = setInterval(cargar, 6000); return () => clearInterval(t); }, [cargar]);
  const votacion = e?.votacion?.id;
  useEffect(() => { setSel([]); }, [votacion]);

  async function votar(unidad: number) {
    if (!e?.votacion || !sel.length || !confirm("El voto no se puede cambiar. ¿Confirmar?")) return;
    setEnviando(true);
    const { data, error } = await supabase.rpc("invitado_votar", { p_codigo: activo, p_votacion: e.votacion.id, p_unidad: unidad, p_opciones: sel });
    setEnviando(false);
    if (error || data?.ok === false) alert(data?.mensaje ?? error?.message);
    cargar();
  }
  const elegir = (id: number) => {
    const max = e?.votacion?.max ?? 1;
    setSel(s => s.includes(id) ? s.filter(x => x !== id) : max === 1 ? [id] : s.length < max ? [...s, id] : s);
  };

  return (
    <MarcoOscuro>
      <div className="mx-auto max-w-md space-y-4">
        {!e ? (
          <section className="mt-12 w-full rounded-[28px] border border-white/10 bg-[#171610]/90 p-6 space-y-4 shadow-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-zinc-400">Bienvenido</p>
            <h1 className="text-[26px] font-bold leading-tight">Usuario temporal</h1>
            <p className="text-sm text-zinc-400">Escribe el código que te entregó la administración.</p>
            <input className="w-full h-16 rounded-[20px] border border-white/10 bg-black/45 px-4 text-center text-2xl font-black uppercase tracking-[0.2em] text-white outline-none focus:border-[color:var(--accent)]" placeholder="CÓDIGO" maxLength={8} value={codigo} onChange={x => setCodigo(x.target.value)} />
            <button className="w-full h-[58px] rounded-[20px] bg-[color:var(--accent)] text-[13px] font-extrabold uppercase tracking-[0.2em] text-[#14110a]" onClick={() => { setError(""); if (codigo.trim() === activo) cargar(); else setActivo(codigo.trim()); }}>Entrar</button>
          </section>
        ) : (
          <>
            <header><h1 className="text-xl font-black">{e.titulo}</h1><p className="text-sm text-slate-300">{e.nombre} {e.entidad && `· ${e.entidad}`}</p></header>
            {!e.votacion ? <p className="rounded-xl bg-white/5 p-5">Espera a que se abra una votación. Esta pantalla se actualiza sola.</p> : (
              <section className="space-y-3">
                <h2 className="text-lg font-black">{e.votacion.titulo}</h2>
                <p className="text-sm text-slate-300">{e.votacion.descripcion}{e.votacion.max > 1 && ` Elige hasta ${e.votacion.max}.`}</p>
                {e.votacion.opciones.map(o => (
                  <button key={o.id} onClick={() => elegir(o.id)} className={`w-full rounded-xl border p-4 text-left font-bold ${sel.includes(o.id) ? "border-[color:var(--accent)] bg-white/10" : "border-white/20"}`}>{o.texto}</button>
                ))}
                {e.unidades.map(u => e.votacion!.votadas.includes(u.id)
                  ? <p key={u.id} className="text-sm font-bold text-[color:var(--accent)]">{u.unidad}: voto registrado</p>
                  : <button key={u.id} disabled={!sel.length || enviando} onClick={() => votar(u.id)} className="w-full h-12 rounded-xl bg-[color:var(--accent)] font-black text-slate-900 disabled:opacity-40">Votar por {u.unidad}</button>)}
              </section>
            )}
          </>
        )}
        {error && <p className="text-sm font-bold text-amber-400">{error}</p>}
      </div>
    </MarcoOscuro>
  );
}
