import type { Metadata } from "next";
import Link from "next/link";
import AdminCatalogo from "@/components/admin/AdminCatalogo";

export const metadata: Metadata = {
  title: "Painel do administrador | UFMA Play",
}

export default function AdminPage() {
  return (
    <main className="min-h-screen bg-fundo text-texto">
      <div className="mx-auto w-full max-w-[1470px] px-4 pb-20 pt-10 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="flex items-center gap-2.5 text-[11px] font-extrabold uppercase tracking-[0.22em] text-dourado">
              <span aria-hidden="true" className="h-0.5 w-5 bg-dourado" />
              Administração
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Painel do administrador</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-texto-suave">
              Ative ou desative vídeos, escolha os destaques da página inicial e cadastre novos vídeos com o link do EduPlay.
            </p>
          </div>
          <Link
            href="/admin/novo"
            className="inline-flex min-h-[44px] items-center rounded-md bg-botao px-5 text-sm font-extrabold text-botao-texto transition hover:bg-botao-hover focus-visible:outline-2 focus-visible:outline-foco"
          >
            Adicionar vídeo
          </Link>
        </div>

        <AdminCatalogo />
      </div>
    </main>
  )
}
