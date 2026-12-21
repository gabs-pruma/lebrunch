"use client";

import { useState } from "react";
import { ModalPedido } from "@/components/modal-pedido";
import { clsx } from "@/lib/utils";
import { pedeDisponibilidade, seloIndisponivel, type Cesta } from "@/data/cestas";
import { linkWhatsApp, mensagens } from "@/data/site";
import { registrar } from "@/lib/analytics";

/**
 * Botão que abre o modal de pedido. Usado na página da cesta, para que o
 * fluxo de escolher data e sair para o WhatsApp seja o mesmo dos cards.
 * Nos modelos de Natal não há data no site: o botão vai direto para o
 * WhatsApp, e a Rebeca confirma a disponibilidade. Modelo esgotado não tem
 * botão: aparece só o aviso.
 */
export function BotaoPedido({
  cesta,
  className,
  rotulo,
  variante = "verde",
}: {
  cesta: Cesta;
  className?: string;
  rotulo?: string;
  /** "ouro" para a Coleção de Natal. */
  variante?: "verde" | "ouro";
}) {
  const [aberto, setAberto] = useState(false);
  const base =
    "inline-flex min-h-13 items-center justify-center gap-2.5 rounded-full px-7 text-[0.8125rem] tracking-[0.14em] uppercase";
  const classes = clsx(
    base,
    "cursor-pointer transition-[background-color,transform] duration-300 ease-suave active:scale-[0.985]",
    variante === "ouro"
      ? "bg-ouro text-noite hover:bg-ouro-claro"
      : "bg-verde-900 text-papel hover:bg-verde-700",
    className,
  );

  // Esgotado ou em breve: nenhum caminho de pedido, só o aviso no lugar do botão.
  const selo = seloIndisponivel(cesta);
  if (selo) {
    return (
      <p
        className={clsx(
          base,
          "border",
          variante === "ouro"
            ? "border-ouro/50 text-ouro-claro"
            : "border-verde-900/25 text-verde-900",
          className,
        )}
      >
        {selo}
      </p>
    );
  }

  if (pedeDisponibilidade(cesta)) {
    return (
      <a
        href={linkWhatsApp(mensagens.pedidoNatal(cesta.nome))}
        target="_blank"
        rel="noopener noreferrer"
        className={classes}
      >
        {rotulo ?? "Pedir pelo WhatsApp"}
      </a>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setAberto(true);
          registrar("view_item", { modelo: cesta.nome, linha: cesta.categoria, valor: cesta.preco });
        }}
        className={classes}
      >
        {rotulo ?? "Quero esse modelo"}
      </button>

      <ModalPedido
        cesta={cesta}
        aberto={aberto}
        onFechar={() => setAberto(false)}
      />
    </>
  );
}
