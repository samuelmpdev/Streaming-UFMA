"use client"

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import CampoFormulario from "@/components/CampoFormulario"
import { buscarMidiaAdmin, criarFilmeAdmin, enviarPosterAdmin, salvarFilmeAdmin } from "@/lib/admin"
import type { DadosFilmeAdmin, MidiaAdmin } from "@/types/admin"

const CLASSIFICACOES = ["AL", "10", "12", "14", "16", "18"]
const TIPOS_IMAGEM = ["image/jpeg", "image/png", "image/webp", "image/gif"]
const TAMANHO_MAXIMO_IMAGEM = 4 * 1024 * 1024

type Campos = {
  titulo: string
  urlVideo: string
  urlPoster: string
  sinopse: string
  dataLancamento: string
  minutos: string
  generos: string
  classificacao: string
  uf: string
  direcao: string
  destaque: boolean
}

const VAZIO: Campos = {
  titulo: "",
  urlVideo: "",
  urlPoster: "",
  sinopse: "",
  dataLancamento: "",
  minutos: "",
  generos: "",
  classificacao: "",
  uf: "",
  direcao: "",
  destaque: false,
}

function doServidor(m: MidiaAdmin): Campos {
  return {
    titulo: m.titulo ?? "",
    urlVideo: m.urlVideo ?? "",
    urlPoster: m.urlPoster ?? "",
    sinopse: m.sinopse ?? "",
    dataLancamento: m.dataLancamento ?? "",
    minutos: m.duracaoSegundos ? String(Math.round(m.duracaoSegundos / 60)) : "",
    generos: (m.generos ?? []).join(", "),
    classificacao: m.classificacaoIndicativa ?? "",
    uf: m.uf ?? "",
    direcao: m.fichaTecnica?.direcao ?? "",
    destaque: m.destaque,
  }
}

export default function FormMidiaAdmin({ id }: { id?: string }) {
  const router = useRouter()
  const [campos, setCampos] = useState<Campos>(VAZIO)
  const [original, setOriginal] = useState<MidiaAdmin | null>(null)
  const [carregando, setCarregando] = useState(Boolean(id))
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [errosCampo, setErrosCampo] = useState<{ titulo?: string; urlVideo?: string; poster?: string }>({})
  const [poster, setPoster] = useState<{ arquivo: File; previa: string } | null>(null)
  const previaAtual = useRef<string | null>(null)

  // a previa do arquivo escolhido e um endereco temporario do navegador: solta quando troca ou sai da tela
  useEffect(() => () => {
    if (previaAtual.current) URL.revokeObjectURL(previaAtual.current)
  }, [])

  function guardarPoster(arquivo: File | null) {
    if (previaAtual.current) URL.revokeObjectURL(previaAtual.current)
    previaAtual.current = arquivo ? URL.createObjectURL(arquivo) : null
    setPoster(arquivo && previaAtual.current ? { arquivo, previa: previaAtual.current } : null)
  }

  function escolherPoster(arquivo: File | null) {
    if (!arquivo) return
    if (!TIPOS_IMAGEM.includes(arquivo.type)) {
      setErrosCampo((e) => ({ ...e, poster: "Use uma imagem JPG, PNG, WebP ou GIF." }))
      return
    }
    if (arquivo.size > TAMANHO_MAXIMO_IMAGEM) {
      setErrosCampo((e) => ({ ...e, poster: "A imagem deve ter no máximo 4 MB." }))
      return
    }
    setErrosCampo((e) => ({ ...e, poster: undefined }))
    guardarPoster(arquivo)
  }

  function removerPoster() {
    guardarPoster(null)
    mudar("urlPoster", "")
    setErrosCampo((e) => ({ ...e, poster: undefined }))
  }

  useEffect(() => {
    if (!id) return
    let ativo = true
    buscarMidiaAdmin(id)
      .then((m) => {
        if (!ativo) return
        setOriginal(m)
        setCampos(doServidor(m))
      })
      .catch((e) => ativo && setErro(e instanceof Error ? e.message : "Não foi possível carregar o vídeo."))
      .finally(() => ativo && setCarregando(false))
    return () => {
      ativo = false
    }
  }, [id])

  function mudar<K extends keyof Campos>(chave: K, valor: Campos[K]) {
    setCampos((c) => ({ ...c, [chave]: valor }))
  }

  async function aoEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setErro(null)

    const novos: typeof errosCampo = {}
    if (!campos.titulo.trim()) novos.titulo = "Digite o título."
    if (!campos.urlVideo.trim()) novos.urlVideo = "Cole o link do vídeo no EduPlay."
    setErrosCampo(novos)
    if (Object.keys(novos).length > 0) return

    setEnviando(true)
    let urlPoster = campos.urlPoster.trim() || null
    if (poster) {
      try {
        urlPoster = await enviarPosterAdmin(poster.arquivo)
      } catch (e) {
        setErro(e instanceof Error ? e.message : "Não foi possível enviar a imagem.")
        setEnviando(false)
        return
      }
    }

    const minutos = Number(campos.minutos)
    const ficha = { ...(original?.fichaTecnica ?? {}) }
    if (campos.direcao.trim()) ficha.direcao = campos.direcao.trim()
    else delete ficha.direcao

    const dados: DadosFilmeAdmin = {
      titulo: campos.titulo.trim(),
      urlVideo: campos.urlVideo.trim(),
      urlPoster,
      sinopse: campos.sinopse.trim() || null,
      dataLancamento: campos.dataLancamento || null,
      duracaoSegundos: campos.minutos && minutos > 0 ? Math.round(minutos * 60) : null,
      generos: campos.generos.split(",").map((g) => g.trim()).filter(Boolean),
      classificacaoIndicativa: campos.classificacao || null,
      uf: campos.uf.trim().toUpperCase() || null,
      fichaTecnica: ficha,
      destaque: campos.destaque,
    }

    try {
      if (id) await salvarFilmeAdmin(id, dados)
      else await criarFilmeAdmin(dados)
      router.push("/admin")
      router.refresh()
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível salvar.")
    } finally {
      setEnviando(false)
    }
  }

  const classificacoes = CLASSIFICACOES.includes(campos.classificacao) || !campos.classificacao
    ? CLASSIFICACOES
    : [...CLASSIFICACOES, campos.classificacao]

  return (
    <main className="min-h-screen bg-fundo text-texto">
      <div className="mx-auto w-full max-w-[860px] px-4 pb-20 pt-10 sm:px-8">
        <nav aria-label="Trilha de navegação" className="mb-6 flex items-center gap-2 text-xs text-texto-suave">
          <Link href="/admin" className="hover:underline">
            Painel do administrador
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-texto">{id ? "Editar vídeo" : "Adicionar vídeo"}</span>
        </nav>

        <h1 className="text-3xl font-extrabold tracking-tight">{id ? "Editar vídeo" : "Adicionar vídeo"}</h1>
        <p className="mt-2 text-sm leading-relaxed text-texto-suave">
          Envie o vídeo pelo EduPlay e cole aqui o link dele. O pôster é um link de imagem.
        </p>

        {original?.origem && (
          <p role="status" className="mt-4 rounded-lg border border-borda border-l-[3px] border-l-dourado bg-superficie px-4 py-3 text-[13px] leading-relaxed text-texto-suave">
            Este vídeo veio do {original.origem}. Se ele mudar lá, a próxima sincronização sobrescreve estes dados.
            Desativar e destacar continuam valendo.
          </p>
        )}

        {carregando ? (
          <p role="status" className="mt-8 text-sm text-texto-suave">
            Carregando…
          </p>
        ) : (
          <form onSubmit={aoEnviar} noValidate className="mt-8 flex flex-col gap-5">
            <CampoFormulario
              id="titulo"
              rotulo="Título *"
              value={campos.titulo}
              onChange={(e) => mudar("titulo", e.target.value)}
              maxLength={200}
              erro={errosCampo.titulo}
            />

            <div className="flex flex-col gap-1.5">
              <CampoFormulario
                id="urlVideo"
                rotulo="Link do vídeo no EduPlay *"
                value={campos.urlVideo}
                onChange={(e) => mudar("urlVideo", e.target.value)}
                placeholder="https://eduplay.rnp.br/app/video/embed/123456"
                erro={errosCampo.urlVideo}
              />
              <p className="text-xs leading-relaxed text-texto-discreto">
                Vale o link do EduPlay com o número do vídeo (com ou sem /embed/) ou o do player da UFMA com videoId. Para
                tocar no player da UFMA, o vídeo precisa ter dados-guarnice.ufma.br nos domínios liberados do EduPlay.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <label htmlFor="poster" className="text-sm font-medium text-texto">
                Pôster
              </label>
              <input
                id="poster"
                type="file"
                accept={TIPOS_IMAGEM.join(",")}
                onChange={(e) => {
                  escolherPoster(e.target.files?.[0] ?? null)
                  e.target.value = ""
                }}
                aria-describedby="poster-ajuda"
                className="text-sm text-texto-suave file:mr-3 file:cursor-pointer file:rounded-md file:border file:border-borda file:bg-superficie file:px-4 file:py-2 file:text-sm file:font-bold file:text-texto hover:file:bg-superficie-hover"
              />
              <p id="poster-ajuda" className="text-xs text-texto-discreto">
                JPG, PNG, WebP ou GIF, até 4 MB. A imagem sobe sozinha para o armazenamento ao salvar.
              </p>
              {errosCampo.poster && (
                <p role="alert" className="text-sm text-erro">
                  {errosCampo.poster}
                </p>
              )}
              {(poster?.previa ?? (campos.urlPoster.trim() || null)) && (
                <div className="flex flex-wrap items-end gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element -- previa da imagem escolhida */}
                  <img
                    src={poster?.previa ?? campos.urlPoster.trim()}
                    alt="Prévia do pôster"
                    className="h-44 w-auto rounded-md border border-borda object-cover"
                  />
                  <button
                    type="button"
                    onClick={removerPoster}
                    className="rounded-md border border-borda bg-superficie px-3 py-1.5 text-xs font-bold hover:bg-superficie-hover"
                  >
                    Remover pôster
                  </button>
                </div>
              )}
            </div>

            <Area id="sinopse" rotulo="Sinopse">
              <textarea
                id="sinopse"
                value={campos.sinopse}
                onChange={(e) => mudar("sinopse", e.target.value)}
                rows={5}
                className="rounded-lg border border-borda-campo bg-fundo px-3 py-2.5 text-texto outline-none focus:border-dourado focus:ring-2 focus:ring-foco/30"
              />
            </Area>

            <div className="grid gap-5 sm:grid-cols-2">
              <CampoFormulario
                id="dataLancamento"
                rotulo="Data de lançamento"
                type="date"
                value={campos.dataLancamento}
                onChange={(e) => mudar("dataLancamento", e.target.value)}
              />
              <CampoFormulario
                id="minutos"
                rotulo="Duração (minutos)"
                type="number"
                min={0}
                value={campos.minutos}
                onChange={(e) => mudar("minutos", e.target.value)}
              />
              <CampoFormulario
                id="generos"
                rotulo="Gêneros (separados por vírgula)"
                value={campos.generos}
                onChange={(e) => mudar("generos", e.target.value)}
                placeholder="Drama, Documentário"
              />
              <CampoFormulario
                id="direcao"
                rotulo="Direção"
                value={campos.direcao}
                onChange={(e) => mudar("direcao", e.target.value)}
              />
              <Area id="classificacao" rotulo="Classificação indicativa">
                <select
                  id="classificacao"
                  value={campos.classificacao}
                  onChange={(e) => mudar("classificacao", e.target.value)}
                  className="rounded-lg border border-borda-campo bg-fundo px-3 py-2.5 text-texto outline-none focus:border-dourado"
                >
                  <option value="">Não informada</option>
                  {classificacoes.map((c) => (
                    <option key={c} value={c}>
                      {c === "AL" ? "Livre (AL)" : c}
                    </option>
                  ))}
                </select>
              </Area>
              <CampoFormulario
                id="uf"
                rotulo="Estado (UF)"
                value={campos.uf}
                onChange={(e) => mudar("uf", e.target.value)}
                maxLength={2}
                placeholder="MA"
              />
            </div>

            <label className="flex items-center gap-3 text-sm font-medium">
              <input
                type="checkbox"
                checked={campos.destaque}
                onChange={(e) => mudar("destaque", e.target.checked)}
                className="h-4 w-4 accent-dourado"
              />
              Mostrar nos destaques da página inicial
            </label>

            {erro && (
              <p role="alert" className="rounded-lg border border-erro/50 bg-superficie px-4 py-3 text-sm text-erro">
                {erro}
              </p>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={enviando}
                className="inline-flex min-h-[44px] items-center rounded-md bg-botao px-6 text-sm font-extrabold text-botao-texto transition hover:bg-botao-hover focus-visible:outline-2 focus-visible:outline-foco disabled:opacity-60"
              >
                {enviando ? "Salvando…" : id ? "Salvar alterações" : "Adicionar vídeo"}
              </button>
              <Link
                href="/admin"
                className="inline-flex min-h-[44px] items-center rounded-md border border-borda bg-superficie px-5 text-sm font-bold hover:bg-superficie-hover"
              >
                Cancelar
              </Link>
              {id && (
                <Link
                  href={`/catalogo/${id}`}
                  className="inline-flex min-h-[44px] items-center px-2 text-sm font-bold text-dourado hover:underline"
                >
                  Ver no catálogo
                </Link>
              )}
            </div>
          </form>
        )}
      </div>
    </main>
  )
}

function Area({ id, rotulo, children }: { id: string; rotulo: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-texto">
        {rotulo}
      </label>
      {children}
    </div>
  )
}
