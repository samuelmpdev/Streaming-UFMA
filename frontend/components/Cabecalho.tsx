"use client"

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import BotaoSair from "@/components/BotaoSair";
import { semMenu } from "@/lib/rotas";

type ItemMenu = {
    href: string
    rotulo: string
    tambem?: string[]
}

const ITENS: ItemMenu[] = [
    { href: "/catalogo", rotulo: "Catálogo", tambem: ["/assistir"] },
    { href: "/minha-lista", rotulo: "Minha Lista" },
    { href: "/perfil", rotulo: "Perfil" },
]

function estaAtivo(pathname: string, item: ItemMenu) {
    return [item.href, ...(item.tambem ?? [])].some(
        (rota) => pathname === rota || pathname.startsWith(`${rota}/`),
    )
}

export default function Cabecalho({ logado, admin = false }: { logado: boolean; admin?: boolean }) {
    const pathname = usePathname()
    const [aberto, setAberto] = useState(false)

    if (semMenu(pathname)) return null

    const itens = !logado
        ? ITENS.filter((item) => item.href === "/catalogo")
        : admin
            ? [...ITENS, { href: "/admin", rotulo: "Admin" }]
            : ITENS
    const loginHref = `/login?destino=${encodeURIComponent(pathname)}`

    return (
        <header id="menu" tabIndex={-1} className="sticky top-0 outline-none z-50 border-b border-cabecalho-borda bg-cabecalho shadow-[0_6px_20px_rgba(36,5,23,.09)]">
            <div className="mx-auto flex h-[70px] w-full max-w-[1470px] items-center gap-6 px-4 sm:h-[84px] sm:px-8 lg:px-12">
                <Link
                    href="/catalogo"
                    aria-label="UFMA Play — ir para o catálogo"
                    className="flex-none rounded text-2xl font-black tracking-tight text-cabecalho-ativo focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cabecalho-foco focus-visible:ring-offset-2"
                >
                    UFMA
                    <span className="ml-1 text-[0.79em] tracking-wide text-cabecalho-detalhe">
                        PLAY<span className="text-cabecalho-ativo">.</span>
                    </span>
                </Link>

                <nav aria-label="Navegação principal" className="hidden h-full flex-1 items-center gap-7 md:flex">
                    {itens.map((item) => {
                        const ativo = estaAtivo(pathname, item)
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                aria-current={ativo ? "page" : undefined}
                                className={`relative flex h-full items-center text-[13px] font-bold transition-colors after:absolute after:inset-x-0 after:-bottom-px after:h-[3px] after:rounded-t after:bg-cabecalho-detalhe after:transition-opacity focus-visible:outline-none focus-visible:underline ${ativo
                                        ? "text-cabecalho-ativo after:opacity-100"
                                        : "text-cabecalho-texto after:opacity-0 hover:text-cabecalho-ativo"
                                    }`}
                            >
                                {item.rotulo}
                            </Link>
                        )
                    })}
                </nav>

                <div className="ml-auto flex items-center gap-2">
                    {logado ? (
                        <BotaoSair className="hidden rounded-md border border-cabecalho-borda bg-cabecalho-botao px-4 py-2 text-xs font-bold text-cabecalho-ativo transition-colors hover:bg-cabecalho-botao-hover disabled:opacity-60 md:inline-flex" />
                    ) : (
                        <>
                            <Link
                                href="/cadastro"
                                className="hidden rounded-md px-3 py-2 text-xs font-bold text-cabecalho-ativo hover:underline md:inline-flex"
                            >
                                Criar conta
                            </Link>
                            <Link
                                href={loginHref}
                                className="inline-flex rounded-md bg-cabecalho-ativo px-4 py-2 text-xs font-bold text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cabecalho-foco focus-visible:ring-offset-2"
                            >
                                Entrar
                            </Link>
                        </>
                    )}

                    <button
                        type="button"
                        onClick={() => setAberto(!aberto)}
                        aria-expanded={aberto}
                        aria-controls="menu-celular"
                        aria-label={aberto ? "Fechar menu" : "Abrir menu"}
                        className="grid h-10 w-10 place-items-center rounded-md border border-cabecalho-borda bg-cabecalho-botao text-cabecalho-ativo md:hidden"
                    >
                        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-none stroke-current" strokeWidth={1.8} strokeLinecap="round">
                            {aberto ? <path d="M18 6 6 18M6 6l12 12" /> : <path d="M3 6h18M3 12h18M3 18h18" />}
                        </svg>
                    </button>
                </div>
            </div>

            {aberto && (
                <nav
                    id="menu-celular"
                    aria-label="Navegação principal"
                    className="flex flex-col border-t border-cabecalho-borda bg-cabecalho px-4 pb-5 pt-2 shadow-[0_19px_35px_rgba(47,9,27,.18)] md:hidden"
                >
                    {itens.map((item) => {
                        const ativo = estaAtivo(pathname, item)
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setAberto(false)}
                                aria-current={ativo ? "page" : undefined}
                                className={`border-l-2 px-3 py-3 text-sm font-bold ${ativo ? "border-cabecalho-detalhe text-cabecalho-ativo" : "border-transparent text-cabecalho-texto"
                                    }`}
                            >
                                {item.rotulo}
                            </Link>
                        )
                    })}
                    {logado ? (
                        <BotaoSair className="mt-2 rounded-md border border-cabecalho-borda bg-cabecalho-botao px-3 py-3 text-left text-sm font-bold text-cabecalho-ativo disabled:opacity-60" />
                    ) : (
                        <Link
                            href="/cadastro"
                            onClick={() => setAberto(false)}
                            className="border-l-2 border-transparent px-3 py-3 text-sm font-bold text-cabecalho-texto"
                        >
                            Criar conta
                        </Link>
                    )}
                </nav>
            )}
        </header>
    )
}