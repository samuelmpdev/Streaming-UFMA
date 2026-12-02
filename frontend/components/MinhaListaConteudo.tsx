"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import MidiaCard from "@/components/MidiaCard"
import {
  avaliarMidia,
  ErroNaoAutenticado,
  listarItensLista,
  listarMinhasAvaliacoes,
  removerAvaliacao,
  removerDaLista,
} from "@/lib/interacoes"
import type { AvaliacaoUsuario, ItemLista, TipoLista } from "@/types/interacoes"

export type AbaMinhaLista = "MINHA_LISTA" | "FAVORITOS" | "AVALIACOES"

type Props = {
  abaInicial?: AbaMinhaLista
}

export default function MinhaListaConteudo({ abaInicial = "MINHA_LISTA" }: Props) {
  const [aba, setAba] = useState<AbaMinhaLista>(abaInicial)
  const [itens, setItens] = useState<ItemLista[]>([])
  const [avaliacoes, setAvaliacoes] = useState<AvaliacaoUsuario[]>([])
  const [carregando, setCarregando] = useState(true)
  const [naoAutenticado, setNaoAutenticado] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [processandoId, setProcessandoId] = useState<string | null>(null)

  useEffect(() => {
    let ativo = true

    Promise.all([listarItensLista(), listarMinhasAvaliacoes()])
      .then(([listaItens, listaAvaliacoes]) => {
        if (!ativo) return
        setItens(listaItens)
        setAvaliacoes(listaAvaliacoes)
      })
      .catch((e) => {
        if (!ativo) return
        if (e instanceof ErroNaoAutenticado) {
          setNaoAutenticado(true)
        } else {
          setErro(e instanceof Error ? e.message : "Erro ao carregar seus dados.")
        }
      })
      .finally(() => {
        if (ativo) setCarregando(false)
      })

    return () => {
      ativo = false
    }
  }, [])

  const itensMinhaLista = useMemo(
    () => itens.filter((i) => i.tipo === "MINHA_LISTA"),
    [itens],
  )
  const itensFavoritos = useMemo(
    () => itens.filter((i) => i.tipo === "FAVORITOS"),
    [itens],
  )

  async function aoRemoverItem(midiaId: string, tipo: TipoLista) {
    setErro(null)
    setProcessandoId(`${tipo}-${midiaId}`)
    try {
      await removerDaLista(midiaId, tipo)
      setItens((anterior) =>
        anterior.filter((i) => !(i.midiaId === midiaId && i.tipo === tipo)),
      )
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível remover o item.")
    } finally {
      setProcessandoId(null)
    }
  }

  async function aoAlterarNota(midiaId: string, nota: number) {
    setErro(null)
    setProcessandoId(`AVALIACAO-${midiaId}`)
    try {
      const resp = await avaliarMidia(midiaId, nota)
      setAvaliacoes((anterior) =>
        anterior.map((a) =>
          a.midiaId === midiaId
            ? { ...a, nota: resp.nota, avaliadoEm: resp.avaliadoEm }
            : a,
        ),
      )
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível atualizar a nota.")
    } finally {
      setProcessandoId(null)
    }
  }

  async function aoRemoverAvaliacao(midiaId: string) {
    setErro(null)
    setProcessandoId(`AVALIACAO-${midiaId}`)
    try {
      await removerAvaliacao(midiaId)
      setAvaliacoes((anterior) => anterior.filter((a) => a.midiaId !== midiaId))
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível remover a avaliação.")
    } finally {
      setProcessandoId(null)
    }
  }

  if (carregando) {
    return (
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="aspect-[3/4] animate-pulse rounded-lg bg-[#321a29]"
          />
        ))}
      </div>
    )
  }

  if (naoAutenticado) {
    return (
      <div className="mt-8 flex flex-col items-center gap-3 rounded-xl border border-[#e9bd79]/25 bg-[#321a29] px-6 py-16 text-center">
        <h2 className="text-2xl font-bold text-[#fff9f3]">
          Entre para ver suas listas e avaliações
        </h2>
        <p className="max-w-md text-sm leading-relaxed text-[#d5bec8]">
          Salve filmes e séries para assistir depois, marque seus favoritos e acompanhe
          todas as suas avaliações em estrelas.
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-3">
          <Link
            href="/login"
            className="rounded-md bg-[#eac38b] px-5 py-2.5 text-sm font-extrabold text-[#421a2d] transition hover:bg-[#f5d6a9]"
          >
            Entrar na minha conta
          </Link>
          <Link
            href="/catalogo"
            className="rounded-md border border-[#604052] bg-[#1b1018] px-5 py-2.5 text-sm font-bold text-[#fff9f3] transition hover:bg-[#432335]"
          >
            Explorar catálogo
          </Link>
        </div>
      </div>
    )
  }

  const itensAtuais = aba === "MINHA_LISTA" ? itensMinhaLista : itensFavoritos

  return (
    <>
      <div
        role="tablist"
        aria-label="Seções da sua biblioteca"
        className="mt-8 flex flex-wrap gap-2 border-y border-[#604052] py-4"
      >
        <BotaoAba
          ativo={aba === "MINHA_LISTA"}
          onClick={() => setAba("MINHA_LISTA")}
          rotulo="Minha Lista"
          quantidade={itensMinhaLista.length}
        />
        <BotaoAba
          ativo={aba === "FAVORITOS"}
          onClick={() => setAba("FAVORITOS")}
          rotulo="Favoritos"
          quantidade={itensFavoritos.length}
        />
        <BotaoAba
          ativo={aba === "AVALIACOES"}
          onClick={() => setAba("AVALIACOES")}
          rotulo="Avaliadas"
          quantidade={avaliacoes.length}
        />
      </div>

      {erro && (
        <p role="alert" className="mt-4 text-sm text-[#f87171]">
          {erro}
        </p>
      )}

      {aba !== "AVALIACOES" ? (
        itensAtuais.length > 0 ? (
          <div className="mt-7 grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {itensAtuais.map((item) => {
              const removendo = processandoId === `${item.tipo}-${item.midiaId}`
              return (
                <div key={`${item.tipo}-${item.midiaId}`} className="flex flex-col">
                  <MidiaCard midia={item.midia} />
                  <div className="mt-2.5 flex items-center gap-2">
                    <Link
                      href={`/assistir/${item.midiaId}`}
                      className="flex-1 rounded-md bg-[#eac38b] px-2.5 py-1.5 text-center text-[11px] font-extrabold text-[#421a2d] transition hover:bg-[#f5d6a9]"
                    >
                      Assistir
                    </Link>
                    <button
                      type="button"
                      disabled={removendo}
                      onClick={() => aoRemoverItem(item.midiaId, item.tipo)}
                      className="rounded-md border border-[#604052] bg-[#321a29] px-2.5 py-1.5 text-[11px] font-bold text-[#d5bec8] transition hover:border-[#f87171]/60 hover:text-[#f87171] disabled:opacity-50"
                    >
                      {removendo ? "..." : "Remover"}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <EstadoVazio
            titulo={
              aba === "MINHA_LISTA"
                ? "Sua lista está vazia"
                : "Nenhum favorito ainda"
            }
            descricao={
              aba === "MINHA_LISTA"
                ? "Adicione filmes e séries que você quer assistir depois."
                : "Marque suas produções preferidas com o coração para encontrá-las rapidamente aqui."
            }
          />
        )
      ) : avaliacoes.length > 0 ? (
        <div className="mt-7 grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-4 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {avaliacoes.map((avaliacao) => {
            const ocupada = processandoId === `AVALIACAO-${avaliacao.midiaId}`
            return (
              <div key={avaliacao.midiaId} className="flex flex-col">
                <MidiaCard midia={avaliacao.midia} />
                <div className="mt-2.5 flex flex-col gap-2 rounded-lg border border-[#604052] bg-[#321a29]/60 p-2.5">
                  <div className="flex items-center justify-between gap-1">
                    <div
                      className="flex items-center gap-0.5"
                      aria-label={`Nota ${avaliacao.nota} de 5 estrelas`}
                    >
                      {[1, 2, 3, 4, 5].map((estrela) => (
                        <button
                          key={estrela}
                          type="button"
                          disabled={ocupada}
                          onClick={() => aoAlterarNota(avaliacao.midiaId, estrela)}
                          aria-label={`Alterar para ${estrela} ${estrela === 1 ? "estrela" : "estrelas"}`}
                          className="p-0.5 transition-transform hover:scale-110 disabled:opacity-50"
                        >
                          <svg
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                            className={`h-4 w-4 ${
                              estrela <= avaliacao.nota
                                ? "text-[#ffcb70]"
                                : "text-[#604052]"
                            }`}
                            fill={estrela <= avaliacao.nota ? "currentColor" : "none"}
                            stroke="currentColor"
                            strokeWidth={1.8}
                          >
                            <path d="M12 2.5 14.9 8.4l6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9L12 2.5Z" />
                          </svg>
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      disabled={ocupada}
                      onClick={() => aoRemoverAvaliacao(avaliacao.midiaId)}
                      className="text-[11px] font-semibold text-[#b69ca8] hover:text-[#f87171] disabled:opacity-50"
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <EstadoVazio
          titulo="Você ainda não avaliou nenhuma produção"
          descricao="Abra qualquer filme ou série no catálogo e dê sua nota de 1 a 5 estrelas."
        />
      )}
    </>
  )
}

function BotaoAba({
  ativo,
  onClick,
  rotulo,
  quantidade,
}: {
  ativo: boolean
  onClick: () => void
  rotulo: string
  quantidade: number
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={ativo}
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-extrabold uppercase tracking-wider transition ${
        ativo
          ? "bg-[#eac38b] text-[#421a2d]"
          : "border border-[#604052] bg-[#321a29] text-[#d5bec8] hover:bg-[#432335] hover:text-[#fff9f3]"
      }`}
    >
      <span>{rotulo}</span>
      <span
        className={`rounded-full px-2 py-0.5 text-[11px] ${
          ativo ? "bg-[#421a2d]/15 text-[#421a2d]" : "bg-[#1b1018] text-[#e9bd79]"
        }`}
      >
        {quantidade}
      </span>
    </button>
  )
}

function EstadoVazio({
  titulo,
  descricao,
}: {
  titulo: string
  descricao: string
}) {
  return (
    <div className="mt-7 flex flex-col items-center gap-2 rounded-xl border border-dashed border-[#604052] px-5 py-20 text-center text-[#d5bec8]">
      <h2 className="text-2xl font-bold text-[#fff9f3]">{titulo}</h2>
      <p className="max-w-sm text-sm leading-relaxed">{descricao}</p>
      <Link
        href="/catalogo"
        className="mt-3 rounded-md bg-[#eac38b] px-5 py-3 text-sm font-extrabold text-[#421a2d] transition hover:bg-[#f5d6a9]"
      >
        Explorar catálogo
      </Link>
    </div>
  )
}
