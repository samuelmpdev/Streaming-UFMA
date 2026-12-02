"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { fazerLogout, obterUsuarioAtual } from "@/lib/interacoes"
import type { Usuario } from "@/types/usuario"

export default function BarraNavegacao() {
  const pathname = usePathname()
  const router = useRouter()
  const [usuario, setUsuario] = useState<Usuario | null>(null)
  const [carregado, setCarregado] = useState(false)
  const [saindo, setSaindo] = useState(false)

  useEffect(() => {
    let ativo = true
    obterUsuarioAtual()
      .then((u) => {
        if (ativo) setUsuario(u)
      })
      .finally(() => {
        if (ativo) setCarregado(true)
      })
    return () => {
      ativo = false
    }
  }, [pathname])

  async function aoSair() {
    setSaindo(true)
    try {
      await fazerLogout()
      setUsuario(null)
      router.refresh()
    } finally {
      setSaindo(false)
    }
  }

  const emCatalogo = pathname === "/catalogo" || pathname.startsWith("/catalogo/")
  const emMinhaLista = pathname === "/minha-lista"

  return (
    <header className="sticky top-0 z-30 border-b border-[#604052]/60 bg-[#1b1018]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-[1470px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-12">
        <div className="flex items-center gap-6 sm:gap-8">
          <Link
            href="/catalogo"
            className="text-xl font-extrabold tracking-tight text-[#e9bd79] transition hover:text-[#f5d6a9]"
          >
            UiRA
          </Link>

          <nav aria-label="Navegação principal" className="flex items-center gap-1 sm:gap-2">
            <Link
              href="/catalogo"
              className={`rounded-md px-3 py-1.5 text-sm font-semibold transition ${
                emCatalogo
                  ? "bg-[#321a29] text-[#ffefdb] ring-1 ring-[#e9bd79]/30"
                  : "text-[#d5bec8] hover:bg-[#321a29]/60 hover:text-[#fff9f3]"
              }`}
            >
              Catálogo
            </Link>

            <Link
              href="/minha-lista"
              className={`rounded-md px-3 py-1.5 text-sm font-semibold transition ${
                emMinhaLista
                  ? "bg-[#321a29] text-[#ffefdb] ring-1 ring-[#e9bd79]/30"
                  : "text-[#d5bec8] hover:bg-[#321a29]/60 hover:text-[#fff9f3]"
              }`}
            >
              Minha Lista
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {!carregado ? (
            <div className="h-8 w-24 animate-pulse rounded-md bg-[#321a29]" />
          ) : usuario ? (
            <>
              <span className="hidden text-xs font-medium text-[#d5bec8] sm:inline">
                Olá, <strong className="text-[#ffefdb]">{usuario.nome.split(" ")[0]}</strong>
              </span>
              <button
                type="button"
                onClick={aoSair}
                disabled={saindo}
                className="rounded-md border border-[#604052] bg-[#321a29] px-3 py-1.5 text-xs font-bold text-[#fff9f3] transition hover:bg-[#432335] disabled:opacity-60"
              >
                {saindo ? "Saindo..." : "Sair"}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-md border border-[#604052] bg-[#321a29] px-3 py-1.5 text-xs font-bold text-[#fff9f3] transition hover:bg-[#432335]"
              >
                Entrar
              </Link>
              <Link
                href="/cadastro"
                className="hidden rounded-md bg-[#eac38b] px-3 py-1.5 text-xs font-extrabold text-[#421a2d] transition hover:bg-[#f5d6a9] sm:inline-flex"
              >
                Criar conta
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
