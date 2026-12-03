"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import CampoFormulario from "@/components/CampoFormulario"
import { redefinirSenha } from "@/lib/auth"

const TAMANHO_MINIMO_SENHA = 8

interface Erros {
  senha?: string
  confirmarSenha?: string
  geral?: string
}

export default function RedefinirSenhaForm({ token }: { token: string }) {
  const router = useRouter()
  const [senha, setSenha] = useState("")
  const [confirmarSenha, setConfirmarSenha] = useState("")
  const [erros, setErros] = useState<Erros>({})
  const [enviando, setEnviando] = useState(false)

  function validar(): Erros {
    const novos: Erros = {}
    if (senha.length < TAMANHO_MINIMO_SENHA)
      novos.senha = `A senha precisa ter pelo menos ${TAMANHO_MINIMO_SENHA} caracteres.`
    if (confirmarSenha !== senha) novos.confirmarSenha = "As senhas não são iguais."
    return novos
  }

  async function aoEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()

    const novosErros = validar()
    setErros(novosErros)
    if (Object.keys(novosErros).length > 0) return

    setEnviando(true)
    try {
      await redefinirSenha(token, senha)
      router.push("/login?senha=redefinida")
    } catch (e) {
      setErros({
        geral: e instanceof Error ? e.message : "Não foi possível redefinir a senha. Tente novamente.",
      })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form onSubmit={aoEnviar} noValidate className="flex flex-col gap-4">
      <CampoFormulario
        id="senha"
        rotulo="Nova senha"
        type="password"
        autoComplete="new-password"
        value={senha}
        onChange={(e) => setSenha(e.target.value)}
        erro={erros.senha}
      />

      <CampoFormulario
        id="confirmarSenha"
        rotulo="Confirme a nova senha"
        type="password"
        autoComplete="new-password"
        value={confirmarSenha}
        onChange={(e) => setConfirmarSenha(e.target.value)}
        erro={erros.confirmarSenha}
      />

      {erros.geral && (
        <div role="alert" className="flex flex-col gap-1 text-sm text-erro">
          <p>{erros.geral}</p>
          <Link href="/esqueci-senha" className="font-semibold text-dourado hover:underline">
            Pedir um link novo
          </Link>
        </div>
      )}

      <button
        type="submit"
        disabled={enviando}
        className="mt-2 rounded-lg bg-botao px-4 py-2.5 font-semibold text-botao-texto transition-colors hover:bg-botao-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foco disabled:cursor-not-allowed disabled:opacity-60"
      >
        {enviando ? "Salvando..." : "Salvar nova senha"}
      </button>
    </form>
  )
}
