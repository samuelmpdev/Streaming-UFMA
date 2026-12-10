"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { semMenu } from "@/lib/rotas";

// Aviso para quem esta vendo o site sem login: o que se ganha entrando
export default function FaixaConvidado() {
    const pathname = usePathname()
    const [fechada, setFechada] = useState(false)

    if (fechada || semMenu(pathname)) return null

    return (
        <div className="border-b border-borda bg-superficie text-[13px]">
            <div className="mx-auto flex w-full max-w-[1470px] items-center gap-3 px-4 py-2.5 sm:px-8 lg:px-12">
                <p className="flex-1 leading-snug text-texto-suave">
                    <strong className="text-texto">Você está navegando como convidado.</strong>{" "}
                    Entrando na sua conta você monta a Minha Lista, favorita produções e dá nota aos filmes.
                </p>
                <Link
                    href={`/login?destino=${encodeURIComponent(pathname)}`}
                    className="flex-none rounded-md bg-botao px-4 py-1.5 text-xs font-extrabold text-botao-texto transition hover:bg-botao-hover focus-visible:outline-2 focus-visible:outline-foco"
                >
                    Entrar
                </Link>
                <button
                    type="button"
                    onClick={() => setFechada(true)}
                    aria-label="Fechar aviso"
                    className="grid h-7 w-7 flex-none place-items-center rounded text-texto-suave hover:text-texto focus-visible:outline-2 focus-visible:outline-foco"
                >
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-none stroke-current" strokeWidth={2} strokeLinecap="round">
                        <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                </button>
            </div>
        </div>
    )
}
