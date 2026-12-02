"use client"

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import MidiaCard from "@/components/MidiaCard";
import type { Trilho } from "@/lib/trilhos";

type Props = {
    trilho: Trilho
    prioridade?: boolean
}

export default function TrilhoMidias({ trilho, prioridade = false }: Props) {
    const trilhoRef = useRef<HTMLDivElement>(null)
    const [podeVoltar, setPodeVoltar] = useState(false)
    const [podeAvancar, setPodeAvancar] = useState(false)

    function atualizarSetas() {
        const el = trilhoRef.current
        if (!el) return
        setPodeVoltar(el.scrollLeft > 4)
        setPodeAvancar(el.scrollLeft + el.clientWidth < el.scrollWidth - 4)
    }

    useEffect(() => {
        atualizarSetas()
        window.addEventListener("resize", atualizarSetas)
        return () => window.removeEventListener("resize", atualizarSetas)
    }, [])

    function rolar(direcao: 1 | -1) {
        const el = trilhoRef.current
        if (!el) return
        const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        el.scrollBy({ left: el.clientWidth * 0.8 * direcao, behavior: reduzirMovimento ? "auto" : "smooth" })
    }

    const idTitulo = `trilho-${trilho.titulo.replace(/\s+/g, "-").toLowerCase()}`
    const linkVerTodos = trilho.genero
        ? `/catalogo?genero=${encodeURIComponent(trilho.genero)}#todo-catalogo`
        : "/catalogo#todo-catalogo"

    return (
        <section aria-labelledby={idTitulo} className="mt-12 first:mt-10">
            <div className="mb-5 flex items-end justify-between gap-4">
                <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-dourado">
                        {trilho.subtitulo}
                    </span>
                    <h2 id={idTitulo} className="mt-1.5 text-2xl font-bold tracking-tight sm:text-[28px]">
                        {trilho.titulo}
                    </h2>
                </div>
                <Link
                    href={linkVerTodos}
                    className="inline-flex flex-none items-center gap-1.5 text-xs font-bold text-dourado hover:underline"
                >
                    Ver todos
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-none stroke-current" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12h14m-6-6 6 6-6 6" />
                    </svg>
                </Link>
            </div>

            <div className="relative">
                <BotaoSeta direcao={-1} visivel={podeVoltar} aoClicar={() => rolar(-1)} titulo={trilho.titulo} />

                <div
                    ref={trilhoRef}
                    onScroll={atualizarSetas}
                    className="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-4 pt-1 [scrollbar-width:none] sm:gap-4 [&::-webkit-scrollbar]:hidden"
                >
                    {trilho.midias.map((midia, i) => (
                        <div key={midia.midiaId} className="w-[150px] flex-none snap-start sm:w-[185px] lg:w-[205px]">
                            <MidiaCard midia={midia} prioridade={prioridade && i < 6} />
                        </div>
                    ))}
                </div>

                <BotaoSeta direcao={1} visivel={podeAvancar} aoClicar={() => rolar(1)} titulo={trilho.titulo} />
            </div>
        </section>
    )
}

function BotaoSeta({
    direcao,
    visivel,
    aoClicar,
    titulo,
}: {
    direcao: 1 | -1
    visivel: boolean
    aoClicar: () => void
    titulo: string
}) {
    return (
        <button
            type="button"
            onClick={aoClicar}
            disabled={!visivel}
            aria-label={`Rolar ${titulo} para a ${direcao === 1 ? "direita" : "esquerda"}`}
            className={`absolute top-[37%] z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-borda bg-superficie text-texto shadow-[0_18px_50px_rgba(17,4,12,.40)] transition-opacity hover:bg-superficie-hover disabled:pointer-events-none disabled:opacity-0 md:grid ${
                direcao === 1 ? "-right-5" : "-left-5"
            }`}
        >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-none stroke-current" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
                <path d={direcao === 1 ? "m9 18 6-6-6-6" : "m15 18-6-6 6-6"} />
            </svg>
        </button>
    )
}