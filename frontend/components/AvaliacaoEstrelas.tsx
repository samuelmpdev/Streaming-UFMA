"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  avaliarMidia,
  buscarResumoAvaliacao,
  ErroNaoAutenticado,
  removerAvaliacao,
} from "@/lib/interacoes"
import type { ResumoAvaliacao } from "@/types/interacoes"

type Props = {
  midiaId: string
  compacto?: boolean
}

const NOTAS = [1, 2, 3, 4, 5] as const

export default function AvaliacaoEstrelas({ midiaId, compacto = false }: Props) {
  const pathname = usePathname()
  const [resumo, setResumo] = useState<ResumoAvaliacao>({
    midiaId,
    media: 0,
    total: 0,
    minhaNota: null,
  })
  const [notaHover, setNotaHover] = useState<number | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [precisaLogin, setPrecisaLogin] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  useEffect(() => {
    let ativo = true
    buscarResumoAvaliacao(midiaId)
      .then((dados) => {
        if (ativo) setResumo(dados)
      })
      .catch(() => {
        // Mantém estado padrão caso o backend não responda.
      })
      .finally(() => {
        if (ativo) setCarregando(false)
      })

    return () => {
      ativo = false
    }
  }, [midiaId])

  async function aoSelecionarNota(nota: number) {
    setErro(null)
    setPrecisaLogin(false)

    if (resumo.minhaNota === nota) {
      await aoRemoverNota()
      return
    }

    setSalvando(true)
    try {
      const resposta = await avaliarMidia(midiaId, nota)
      setResumo({
        midiaId,
        media: resposta.mediaGeral,
        total: resposta.totalAvaliacoes,
        minhaNota: resposta.nota,
      })
    } catch (e) {
      if (e instanceof ErroNaoAutenticado) {
        setPrecisaLogin(true)
      } else {
        setErro(e instanceof Error ? e.message : "Erro ao salvar avaliação.")
      }
    } finally {
      setSalvando(false)
    }
  }

  async function aoRemoverNota() {
    setErro(null)
    setPrecisaLogin(false)
    setSalvando(true)

    try {
      await removerAvaliacao(midiaId)
      const atualizado = await buscarResumoAvaliacao(midiaId)
      setResumo(atualizado)
    } catch (e) {
      if (e instanceof ErroNaoAutenticado) {
        setPrecisaLogin(true)
      } else {
        setErro(e instanceof Error ? e.message : "Erro ao remover avaliação.")
      }
    } finally {
      setSalvando(false)
    }
  }

  const notaExibida = notaHover ?? resumo.minhaNota ?? 0
  const mediaFormatada =
    resumo.total > 0 ? resumo.media.toFixed(1).replace(".", ",") : "—"
  const textoTotal =
    resumo.total === 0
      ? "Nenhuma avaliação ainda"
      : resumo.total === 1
        ? "1 avaliação"
        : `${resumo.total} avaliações`

  return (
    <div
      className={`rounded-xl border border-borda bg-superficie/75 ${compacto ? "p-4" : "p-5 sm:p-6"
        }`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-dourado">
            Avaliação da comunidade
          </span>
          <div className="mt-1.5 flex items-baseline gap-2.5">
            <span className="inline-flex items-center gap-1.5 text-2xl font-extrabold text-texto">
              <IconeEstrela preenchida className="h-5 w-5 text-dourado" />
              {carregando ? "..." : mediaFormatada}
            </span>
            <span className="text-xs text-texto-discreto">/ 5</span>
            <span className="text-xs text-texto-suave">· {textoTotal}</span>
          </div>
        </div>

        <div className="flex flex-col items-start gap-1.5 sm:items-end">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-texto-suave">
              {resumo.minhaNota ? `Sua nota: ${resumo.minhaNota}/5` : "Avalie esta produção:"}
            </span>
            {resumo.minhaNota && (
              <button
                type="button"
                onClick={aoRemoverNota}
                disabled={salvando}
                className="text-[11px] font-semibold text-texto-discreto underline-offset-2 hover:text-texto hover:underline disabled:opacity-50"
              >
                Remover
              </button>
            )}
          </div>

          <div
            role="radiogroup"
            aria-label="Avaliação em estrelas"
            onMouseLeave={() => setNotaHover(null)}
            className="flex items-center gap-1"
          >
            {NOTAS.map((nota) => {
              const preenchida = nota <= notaExibida
              const selecionada = resumo.minhaNota === nota

              return (
                <button
                  key={nota}
                  type="button"
                  role="radio"
                  aria-checked={selecionada}
                  aria-label={`Avaliar com ${nota} ${nota === 1 ? "estrela" : "estrelas"}`}
                  disabled={salvando}
                  onMouseEnter={() => setNotaHover(nota)}
                  onClick={() => aoSelecionarNota(nota)}
                  className="rounded p-1 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foco disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <IconeEstrela
                    preenchida={preenchida}
                    className={`h-6 w-6 transition-colors ${preenchida ? "text-dourado" : "text-borda hover:text-dourado/70"
                      }`}
                  />
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {precisaLogin && (
        <p role="status" className="mt-3 text-xs text-texto-claro">
          Entre na sua conta para avaliar esta produção.{" "}
          <Link href={`/login?destino=${encodeURIComponent(pathname)}`} className="font-bold text-dourado hover:underline">
            Fazer login
          </Link>
        </p>
      )}

      {erro && (
        <p role="alert" className="mt-3 text-xs text-erro">
          {erro}
        </p>
      )}
    </div>
  )
}

function IconeEstrela({
  preenchida,
  className,
}: {
  preenchida: boolean
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      fill={preenchida ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 2.5 14.9 8.4l6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9L12 2.5Z" />
    </svg>
  )
}
