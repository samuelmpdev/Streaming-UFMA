"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  adicionarNaLista,
  buscarStatusLista,
  ErroNaoAutenticado,
  removerDaLista,
} from "@/lib/interacoes"
import type { TipoLista } from "@/types/interacoes"

type Props = {
  midiaId: string
  compacto?: boolean
}

export default function BotoesListaMidia({ midiaId, compacto = false }: Props) {
  const [naMinhaLista, setNaMinhaLista] = useState(false)
  const [nosFavoritos, setNosFavoritos] = useState(false)
  const [carregandoTipo, setCarregandoTipo] = useState<TipoLista | null>(null)
  const [precisaLogin, setPrecisaLogin] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  useEffect(() => {
    let ativo = true
    buscarStatusLista(midiaId)
      .then((status) => {
        if (ativo && status) {
          setNaMinhaLista(status.naMinhaLista)
          setNosFavoritos(status.nosFavoritos)
        }
      })
      .catch(() => {
        // Ignora falha silenciosa de status inicial.
      })
    return () => {
      ativo = false
    }
  }, [midiaId])

  async function alternar(tipo: TipoLista) {
    setErro(null)
    setPrecisaLogin(false)
    setCarregandoTipo(tipo)

    const jaEsta = tipo === "MINHA_LISTA" ? naMinhaLista : nosFavoritos

    try {
      if (jaEsta) {
        await removerDaLista(midiaId, tipo)
      } else {
        await adicionarNaLista(midiaId, tipo)
      }

      if (tipo === "MINHA_LISTA") {
        setNaMinhaLista(!jaEsta)
      } else {
        setNosFavoritos(!jaEsta)
      }
    } catch (e) {
      if (e instanceof ErroNaoAutenticado) {
        setPrecisaLogin(true)
      } else {
        setErro(e instanceof Error ? e.message : "Erro ao atualizar sua lista.")
      }
    } finally {
      setCarregandoTipo(null)
    }
  }

  const classeAltura = compacto ? "min-h-[39px] px-4 text-[13px]" : "min-h-[47px] px-5 text-[12px]"

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => alternar("MINHA_LISTA")}
          disabled={carregandoTipo !== null}
          aria-pressed={naMinhaLista}
          className={`inline-flex ${classeAltura} items-center gap-2 rounded-md border font-extrabold backdrop-blur transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffcb70] disabled:cursor-not-allowed disabled:opacity-60 ${
            naMinhaLista
              ? "border-[#e9bd79] bg-[#e9bd79]/20 text-[#ffcb70]"
              : "border-[#ffedde]/45 bg-[#3f1527]/45 text-[#fffaf6] hover:bg-[#69243e]/60"
          }`}
        >
          <IconeLista marcada={naMinhaLista} />
          {carregandoTipo === "MINHA_LISTA"
            ? "Salvando..."
            : naMinhaLista
              ? "Na Minha Lista"
              : "Minha Lista"}
        </button>

        <button
          type="button"
          onClick={() => alternar("FAVORITOS")}
          disabled={carregandoTipo !== null}
          aria-pressed={nosFavoritos}
          className={`inline-flex ${classeAltura} items-center gap-2 rounded-md border font-extrabold backdrop-blur transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffcb70] disabled:cursor-not-allowed disabled:opacity-60 ${
            nosFavoritos
              ? "border-[#e9bd79] bg-[#e9bd79]/20 text-[#ffcb70]"
              : "border-[#ffedde]/45 bg-[#3f1527]/45 text-[#fffaf6] hover:bg-[#69243e]/60"
          }`}
        >
          <IconeCoracao preenchido={nosFavoritos} />
          {carregandoTipo === "FAVORITOS"
            ? "Salvando..."
            : nosFavoritos
              ? "Favoritado"
              : "Favoritar"}
        </button>
      </div>

      {precisaLogin && (
        <p role="status" className="text-xs text-[#ffefdb]">
          Entre na sua conta para salvar em Minha Lista ou Favoritos.{" "}
          <Link href="/login" className="font-bold text-[#e9bd79] hover:underline">
            Fazer login
          </Link>
        </p>
      )}

      {erro && (
        <p role="alert" className="text-xs text-[#f87171]">
          {erro}
        </p>
      )}
    </div>
  )
}

function IconeLista({ marcada }: { marcada: boolean }) {
  if (marcada) {
    return (
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="h-4 w-4 fill-none stroke-current"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5 13l4 4L19 7" />
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-4 w-4 fill-none stroke-current"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}

function IconeCoracao({ preenchido }: { preenchido: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-4 w-4"
      fill={preenchido ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 21s-7-4.35-9.33-8.36C.77 9.4 2.34 5 6.3 5c2.2 0 3.74 1.15 4.7 2.48C11.96 6.15 13.5 5 15.7 5c3.96 0 5.53 4.4 3.63 7.64C19 16.65 12 21 12 21Z" />
    </svg>
  )
}
