import { useEffect, useRef } from "react";
import { supabase } from "./supabase";

/** Vuelve a consultar apenas la base avisa que algo cambió. El sondeo de cada pantalla queda como respaldo. */
export function useEnVivo(recargar: () => void) {
  const ref = useRef(recargar);
  useEffect(() => { ref.current = recargar; });
  useEffect(() => {
    let espera: ReturnType<typeof setTimeout> | null = null;
    // Se agrupan los avisos y se reparten las consultas para no saturar la base cuando todos votan a la vez
    const canal = supabase.channel("asamblea").on("broadcast", { event: "cambio" }, () => {
      if (espera) return;
      espera = setTimeout(() => { espera = null; ref.current(); }, 300 + Math.random() * 900);
    }).subscribe();
    return () => { if (espera) clearTimeout(espera); supabase.removeChannel(canal); };
  }, []);
}
