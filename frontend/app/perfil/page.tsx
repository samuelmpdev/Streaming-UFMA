import type { Metadata } from "next";
import ExcluirConta from "@/components/perfil/ExcluirConta";
import FormNome from "@/components/perfil/FormNome";
import FormSenha from "@/components/perfil/FormSenha";
import { chamarBackend } from "@/lib/backend-autenticado";
import type { Usuario } from "@/types/usuario";

export const metadata: Metadata = {
  title: "Perfil | UFMA Play",
}

export default async function PerfilPage() {
  const resposta = await chamarBackend<Usuario>("/usuario/me")
  const usuario = resposta.ok ? resposta.dados : null

  return (
    <main className="min-h-screen bg-[#1b1018] text-[#fff9f3]">
      <div className="mx-auto w-full max-w-3xl px-4 pb-20 pt-10 sm:px-8">
        <span className="flex items-center gap-2.5 text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#e9bd79]">
          <span aria-hidden="true" className="h-0.5 w-5 bg-[#e9bd79]" />
          Minha conta
        </span>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">Perfil</h1>

        {!usuario ? (
          <p role="alert" className="mt-8 rounded-xl border border-[#604052] bg-[#321a29] p-6 text-sm text-[#d5bec8]">
            Não foi possível carregar seus dados agora. Recarregue a página em instantes.
          </p>
        ) : (
          <>
            <p className="mt-3 text-[15px] text-[#d5bec8]">
              Conectado como <strong className="text-[#fff9f3]">{usuario.email}</strong>
            </p>

            <div className="mt-10 flex flex-col gap-6">
              <Secao titulo="Dados pessoais" descricao="O nome aparece para você dentro da plataforma.">
                <FormNome key={usuario.nome} nomeAtual={usuario.nome} email={usuario.email} />
              </Secao>

              <Secao titulo="Senha" descricao="Use pelo menos 8 caracteres.">
                <FormSenha />
              </Secao>

              <Secao
                titulo="Excluir conta"
                descricao="Apaga sua conta e seus dados. Não dá para desfazer."
                perigo
              >
                <ExcluirConta />
              </Secao>
            </div>
          </>
        )}
      </div>
    </main>
  )
}

function Secao({
  titulo,
  descricao,
  perigo = false,
  children,
}: {
  titulo: string
  descricao: string
  perigo?: boolean
  children: React.ReactNode
}) {
  return (
    <section
      aria-labelledby={`secao-${titulo}`}
      className={`rounded-xl border bg-[#321a29] p-6 sm:p-8 ${perigo ? "border-[#f87171]/40" : "border-[#604052]"}`}
    >
      <h2 id={`secao-${titulo}`} className={`text-xl font-bold tracking-tight ${perigo ? "text-[#fca5a5]" : ""}`}>
        {titulo}
      </h2>
      <p className="mb-6 mt-1 text-sm text-[#d5bec8]">{descricao}</p>
      {children}
    </section>
  )
}