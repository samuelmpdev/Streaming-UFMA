import type { Metadata } from "next";
import { connection } from "next/server";
import CatalogoGrade from "@/components/CatalogoGrade";
import TrilhoMidias from "@/components/TrilhoMidias";
import { carregarMidias, carregarVitrines } from "@/lib/carregar-midias";
import { montarTrilhos } from "@/lib/trilhos";
import { resumir } from "@/types/midia";

export const metadata: Metadata = {
  title: "Catálogo | UFMA Play",
}

type Props = {
  searchParams: Promise<{ genero?: string }>
}

export default async function CatalogoPage({ searchParams }: Props) {
  const { genero } = await searchParams
  // (o backend não está de pé durante o build). Os dados em si vêm do cache de 60s do getMidias.
  await connection()
  const [{ midias }, { destaques, emAlta }] = await Promise.all([carregarMidias(), carregarVitrines()])
  const resumos = midias.map(resumir)
  const trilhos = montarTrilhos(resumos, {
    destaques: destaques.map(resumir),
    emAlta: emAlta.map(resumir),
  })

  return (
    <main className="min-h-screen bg-fundo text-texto">
      <div className="mx-auto w-full max-w-[1470px] px-4 pb-20 pt-10 sm:px-8 lg:px-12">
        <span className="flex items-center gap-2.5 text-[11px] font-extrabold uppercase tracking-[0.22em] text-dourado">
          <span aria-hidden="true" className="h-0.5 w-5 bg-dourado" />
          Catálogo audiovisual
        </span>

        <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
          Encontre sua próxima história.
        </h1>
        <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-texto-suave">
          Filmes, séries, documentários e curtas com diferentes olhares sobre cultura, cidade e pertencimento.
        </p>

        {trilhos.map((trilho, i) => (
          <TrilhoMidias key={trilho.titulo} trilho={trilho} prioridade={i === 0} />
        ))}

        <section id="todo-catalogo" aria-labelledby="titulo-todo-catalogo" className="mt-16 scroll-mt-28">
          <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-dourado">
            Busque e filtre
          </span>
          <h2 id="titulo-todo-catalogo" className="mt-1.5 text-2xl font-bold tracking-tight sm:text-[28px]">
            Todo o catálogo
          </h2>

          <CatalogoGrade key={genero ?? ""} midias={resumos} generoInicial={genero ?? ""} />
        </section>
      </div>
    </main>
  )
}
