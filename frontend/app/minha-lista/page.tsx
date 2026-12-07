import type { Metadata } from "next";
import Link from "next/link";
import MinhaListaConteudo, { type AbaMinhaLista } from "@/components/MinhaListaConteudo";

export const metadata: Metadata = {
  title: "Minha Lista e Favoritos | UFMA Play",
}

type Props = {
  searchParams: Promise<{ aba?: string }>
}

function resolverAba(aba?: string): AbaMinhaLista {
  if (aba === "favoritos") return "FAVORITOS"
  if (aba === "avaliacoes") return "AVALIACOES"
  return "MINHA_LISTA"
}

export default async function MinhaListaPage({ searchParams }: Props) {
  const { aba } = await searchParams
  const abaInicial = resolverAba(aba)

  return (
    <main className="min-h-screen bg-fundo text-texto">
      <div className="mx-auto w-full max-w-[1470px] px-4 pb-20 pt-10 sm:px-8 lg:px-12">
        <nav
          aria-label="Trilha de navegação"
          className="mb-6 flex items-center gap-2 text-xs text-texto-suave"
        >
          <Link href="/catalogo" className="hover:underline">
            Catálogo
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-texto">Minha Lista e Favoritos</span>
        </nav>

        <span className="flex items-center gap-2.5 text-[11px] font-extrabold uppercase tracking-[0.22em] text-dourado">
          <span aria-hidden="true" className="h-0.5 w-5 bg-dourado" />
          Sua biblioteca pessoal
        </span>

        <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
          Minha Lista e Favoritos.
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-texto-suave">
          Organize as produções que você quer assistir, guarde seus favoritos e revise suas
          avaliações em estrelas.
        </p>

        <MinhaListaConteudo abaInicial={abaInicial} />
      </div>
    </main>
  )
}
