"use client";

import { useState } from "react";
import { IconeDivisa } from "@/components/icones";
import { clsx } from "@/lib/utils";

/**
 * Calendário do dia da entrega, no lugar do `<input type="date">`: o
 * calendário nativo do celular só aceita mínimo e máximo, e não trava dias
 * soltos. Aqui o dia antes do mínimo e os `fechados` ficam sem clique.
 * Datas sempre como "AAAA-MM-DD", montadas à meia-noite local.
 */

const SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];
const SEMANA_EXTENSO = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

function iso(a: number, m: number, d: number): string {
  return `${a}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export function CalendarioEntrega({
  valor,
  minimo,
  fechados,
  onEscolher,
  idRotulo,
}: {
  valor: string;
  minimo: string;
  fechados: readonly string[];
  onEscolher: (dia: string) => void;
  /** id do texto que nomeia o calendário. */
  idRotulo: string;
}) {
  const [aSel, mSel] = valor.split("-").map(Number);
  const [aMin, mMin] = minimo.split("-").map(Number);
  // mês à mostra, contado em meses desde o ano zero
  const [mes, setMes] = useState(aSel * 12 + (mSel - 1));
  const ano = Math.floor(mes / 12);
  const mesDoAno = mes % 12;
  const primeiroMes = aMin * 12 + (mMin - 1);

  const inicio = new Date(ano, mesDoAno, 1).getDay();
  const total = new Date(ano, mesDoAno + 1, 0).getDate();
  const nomeMes = new Date(ano, mesDoAno, 1).toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });

  return (
    <div role="group" aria-labelledby={idRotulo} className="rounded-xl border border-verde-900/20 p-2 sm:p-3">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setMes(mes - 1)}
          disabled={mes <= primeiroMes}
          aria-label="Mês anterior"
          className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-verde-900 transition-colors duration-300 hover:bg-verde-900/8 disabled:cursor-not-allowed disabled:opacity-30"
        >
          <IconeDivisa className="size-4 rotate-180" />
        </button>
        <p aria-live="polite" className="text-[0.9375rem] text-verde-900 first-letter:uppercase">
          {nomeMes}
        </p>
        <button
          type="button"
          onClick={() => setMes(mes + 1)}
          aria-label="Próximo mês"
          className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-verde-900 transition-colors duration-300 hover:bg-verde-900/8"
        >
          <IconeDivisa className="size-4" />
        </button>
      </div>

      <div className="mt-1 grid grid-cols-7 text-center">
        {SEMANA.map((d, i) => (
          <span key={i} aria-hidden className="py-1.5 text-[0.75rem] text-tinta-suave">
            {d}
          </span>
        ))}
        {Array.from({ length: inicio }, (_, i) => (
          <span key={`vazio-${i}`} aria-hidden />
        ))}
        {Array.from({ length: total }, (_, i) => {
          const dia = i + 1;
          const data = iso(ano, mesDoAno, dia);
          const livre = data >= minimo && !fechados.includes(data);
          const escolhido = data === valor;
          const semana = SEMANA_EXTENSO[(inicio + i) % 7];
          return (
            <button
              key={data}
              type="button"
              disabled={!livre}
              aria-pressed={escolhido}
              aria-label={`${semana}, ${dia} de ${nomeMes}`}
              onClick={() => onEscolher(data)}
              className={clsx(
                "mx-auto inline-flex aspect-square w-full max-w-11 items-center justify-center rounded-full text-[0.9375rem] transition-colors duration-300",
                escolhido
                  ? "bg-verde-900 text-papel"
                  : livre
                    ? "cursor-pointer text-verde-900 hover:bg-verde-900/8"
                    : "cursor-not-allowed text-tinta-suave/35",
              )}
            >
              {dia}
            </button>
          );
        })}
      </div>
    </div>
  );
}
