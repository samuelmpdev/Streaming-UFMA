"use client"

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { alternarAltoContraste, altoContrasteLigado, observarAltoContraste } from "@/lib/alto-contraste";
import { semMenu } from "@/lib/rotas";

export default function BarraInstitucional() {
    const pathname = usePathname()
    const temMenu = !semMenu(pathname)

    const contraste = useSyncExternalStore(observarAltoContraste, altoContrasteLigado, () => false)

    return (
        <>
            <nav aria-label="Atalhos de acessibilidade" className="contents">
                <a href="#conteudo" accessKey="1" className={estiloAtalho}>
                    Ir para o conteúdo [1]
                </a>
                {temMenu && (
                    <a href="#menu" accessKey="2" className={estiloAtalho}>
                        Ir para o menu [2]
                    </a>
                )}
                <a href="#rodape" accessKey="4" className={estiloAtalho}>
                    Ir para o rodapé [4]
                </a>
            </nav>

            <div className="border-b border-borda bg-faixa text-[11px] text-texto-suave">
                <div className="mx-auto flex h-9 w-full max-w-[1470px] items-center gap-3 px-4 sm:px-8 lg:px-12">
                    <span aria-hidden="true" className="text-dourado">
                        ◆
                    </span>
                    <p className="truncate">
                        <strong className="font-extrabold tracking-wide text-texto">UNIVERSIDADE FEDERAL DO MARANHÃO</strong>
                        <span aria-hidden="true" className="mx-2 text-borda-forte">
                            |
                        </span>
                        <span className="hidden sm:inline">Ministério da Educação</span>
                    </p>

                    <span className="ml-auto hidden flex-none text-[10px] font-bold uppercase tracking-[0.14em] text-texto-discreto md:inline">
                        Projeto acadêmico · não oficial
                    </span>

                    <button
                        type="button"
                        onClick={alternarAltoContraste}
                        aria-pressed={contraste}
                        className="ml-auto inline-flex flex-none items-center gap-1.5 rounded px-2 py-1 font-bold text-texto hover:underline focus-visible:outline-2 focus-visible:outline-foco md:ml-0"
                    >
                        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5 fill-none stroke-current" strokeWidth={2}>
                            <circle cx="12" cy="12" r="9" />
                            <path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" stroke="none" />
                        </svg>
                        Alto contraste
                    </button>
                </div>
            </div>
        </>
    )
}

const estiloAtalho =
    "sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-md focus:bg-botao focus:px-4 focus:py-3 focus:text-sm focus:font-bold focus:text-botao-texto focus:shadow-lg focus:outline-2 focus:outline-offset-2 focus:outline-foco"
