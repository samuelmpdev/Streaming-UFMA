"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { alterarDestaqueAdmin, alterarStatusAdmin, listarMidiasAdmin } from "@/lib/admin"
import { anoDe } from "@/lib/formatar"
import type { MidiaAdmin, MidiaAdminResumo } from "@/types/admin"

type Filtro = "todos" | "ativos" | "inativos" | "destaques"

const POR_PAGINA = 50

function resumir(m: MidiaAdmin): MidiaAdminResumo {
  return {
    midiaId: m.midiaId,
    tipo: m.tipo,
    titulo: m.titulo,
    dataLancamento: m.dataLancamento,
    urlPoster: m.urlPoster,
    status: m.status,
    destaque: m.destaque,
    origem: m.origem,
    visualizacoes: m.visualizacoes,
  }
}

export default function AdminCatalogo() {
  const [itens, setItens] = useState<MidiaAdminResumo[] | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [busca, setBusca] = useState("")
  const [filtro, setFiltro] = useState<Filtro>("todos")
  const [limite, setLimite] = useState(POR_PAGINA)
  const [ocupado, setOcupado] = useState<string | null>(null)

  useEffect(() => {
    let ativo = true
    listarMidiasAdmin()
      .then((dados) => ativo && setItens(dados))
      .catch((e) => ativo && setErro(e instanceof Error ? e.message : "Erro ao carregar."))
    return () => {
      ativo = false
    }
  }, [])

  const filtrados = useMemo(() => {
    if (!itens) return []
    const termo = busca.trim().toLowerCase()
    return itens.filter((m) => {
      if (termo && !m.titulo.toLowerCase().includes(termo)) return false
      if (filtro === "ativos") return m.status === "ATIVA"
      if (filtro === "inativos") return m.status === "INATIVA"
      if (filtro === "destaques") return m.destaque
      return true
    })
  }, [itens, busca, filtro])

  async function mudar(m: MidiaAdminResumo, acao: "status" | "destaque") {
    setErro(null)
    setOcupado(`${acao}-${m.midiaId}`)
    try {
      const atualizado =
        acao === "status"
          ? await alterarStatusAdmin(m.midiaId, m.status !== "ATIVA")
          : await alterarDestaqueAdmin(m.midiaId, !m.destaque)
      setItens((atuais) => atuais?.map((x) => (x.midiaId === m.midiaId ? resumir(atualizado) : x)) ?? null)
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível salvar.")
    } finally {
      setOcupado(null)
    }
  }

  if (erro && !itens) {
    return (
      <p role="alert" className="mt-8 rounded-lg border border-erro/50 bg-superficie p-4 text-sm text-erro">
        {erro}
      </p>
    )
  }

  if (!itens) {
    return (
      <p role="status" className="mt-8 text-sm text-texto-suave">
        Carregando o catálogo…
      </p>
    )
  }

  const destaques = itens.filter((m) => m.destaque && m.status === "ATIVA").length
  const visiveis = filtrados.slice(0, limite)

  return (
    <section className="mt-8" aria-label="Vídeos do catálogo">
      <div className="flex flex-wrap items-center gap-3">
        <label className="sr-only" htmlFor="busca-admin">
          Buscar por título
        </label>
        <input
          id="busca-admin"
          type="search"
          value={busca}
          onChange={(e) => {
            setBusca(e.target.value)
            setLimite(POR_PAGINA)
          }}
          placeholder="Buscar por título"
          className="min-w-[240px] flex-1 rounded-lg border border-borda-campo bg-fundo px-3 py-2.5 text-sm text-texto outline-none placeholder:text-texto-discreto focus:border-dourado focus:ring-2 focus:ring-foco/30"
        />
        <label className="sr-only" htmlFor="filtro-admin">
          Filtrar
        </label>
        <select
          id="filtro-admin"
          value={filtro}
          onChange={(e) => {
            setFiltro(e.target.value as Filtro)
            setLimite(POR_PAGINA)
          }}
          className="rounded-lg border border-borda-campo bg-fundo px-3 py-2.5 text-sm text-texto outline-none focus:border-dourado"
        >
          <option value="todos">Todos</option>
          <option value="ativos">Ativos</option>
          <option value="inativos">Desativados</option>
          <option value="destaques">Destaques</option>
        </select>
      </div>

      <p className="mt-3 text-xs text-texto-suave">
        {filtrados.length} de {itens.length} vídeos · {destaques} em destaque na página inicial
      </p>

      {erro && (
        <p role="alert" className="mt-3 text-sm text-erro">
          {erro}
        </p>
      )}

      <div className="mt-4 overflow-x-auto rounded-lg border border-borda">
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <caption className="sr-only">Vídeos do catálogo, com status e destaque</caption>
          <thead className="bg-fundo-elevado text-[11px] uppercase tracking-wider text-texto-discreto">
            <tr>
              <th scope="col" className="px-3 py-2.5 font-bold">Vídeo</th>
              <th scope="col" className="px-3 py-2.5 font-bold">Origem</th>
              <th scope="col" className="px-3 py-2.5 text-right font-bold">Views</th>
              <th scope="col" className="px-3 py-2.5 font-bold">Status</th>
              <th scope="col" className="px-3 py-2.5 text-right font-bold">Ações</th>
            </tr>
          </thead>
          <tbody>
            {visiveis.map((m) => {
              const ativa = m.status === "ATIVA"
              return (
                <tr key={m.midiaId} className="border-t border-borda align-middle">
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-3">
                      {m.urlPoster ? (
                        // eslint-disable-next-line @next/next/no-img-element -- miniatura pequena da lista
                        <img src={m.urlPoster} alt="" className="h-12 w-9 flex-none rounded object-cover" />
                      ) : (
                        <span aria-hidden="true" className="h-12 w-9 flex-none rounded bg-superficie" />
                      )}
                      <div className="min-w-0">
                        <Link href={`/admin/${m.midiaId}`} className="line-clamp-2 font-bold hover:underline">
                          {m.titulo}
                        </Link>
                        <span className="text-xs text-texto-suave">
                          {[m.tipo, anoDe(m.dataLancamento)].filter(Boolean).join(" · ")}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-xs text-texto-suave">{m.origem ?? "Manual"}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-texto-suave">{m.visualizacoes}</td>
                  <td className="px-3 py-2.5">
                    <span
                      className={`rounded px-2 py-0.5 text-[11px] font-bold ${ativa ? "bg-sucesso/15 text-sucesso" : "bg-erro/15 text-erro"}`}
                    >
                      {ativa ? "Ativo" : "Desativado"}
                    </span>
                    {m.destaque && (
                      <span className="ml-1.5 rounded bg-dourado/15 px-2 py-0.5 text-[11px] font-bold text-dourado">
                        Destaque
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => mudar(m, "destaque")}
                        disabled={ocupado !== null}
                        aria-pressed={m.destaque}
                        className="rounded-md border border-borda bg-superficie px-3 py-1.5 text-xs font-bold hover:bg-superficie-hover disabled:opacity-50"
                      >
                        {m.destaque ? "Tirar destaque" : "Destacar"}
                      </button>
                      <button
                        type="button"
                        onClick={() => mudar(m, "status")}
                        disabled={ocupado !== null}
                        className={`rounded-md border px-3 py-1.5 text-xs font-bold disabled:opacity-50 ${ativa ? "border-erro/60 text-erro hover:bg-erro/10" : "border-sucesso/60 text-sucesso hover:bg-sucesso/10"}`}
                      >
                        {ativa ? "Desativar" : "Reativar"}
                      </button>
                      <Link
                        href={`/admin/${m.midiaId}`}
                        className="rounded-md bg-botao px-3 py-1.5 text-xs font-extrabold text-botao-texto hover:bg-botao-hover"
                      >
                        Editar
                      </Link>
                    </div>
                  </td>
                </tr>
              )
            })}
            {visiveis.length === 0 && (
              <tr>
                <td colSpan={5} className="px-3 py-8 text-center text-sm text-texto-suave">
                  Nenhum vídeo encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {filtrados.length > limite && (
        <button
          type="button"
          onClick={() => setLimite((l) => l + POR_PAGINA)}
          className="mt-4 rounded-md border border-borda bg-superficie px-4 py-2 text-sm font-bold hover:bg-superficie-hover"
        >
          Mostrar mais
        </button>
      )}
    </section>
  )
}
