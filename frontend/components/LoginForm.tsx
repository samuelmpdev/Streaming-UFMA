"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import CampoFormulario from "@/components/CampoFormulario"
import { fazerLogin } from "@/lib/auth"
import { destinoSeguro } from "@/lib/destino"

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface Erros {
  email?: string
  senha?: string
  geral?: string
}

interface LoginFormProps {
  contaCriada?: boolean
  senhaRedefinida?: boolean
  // Página que a pessoa tentou abrir antes de ser mandada para o login (vem do ?destino=)
  destino?: string
}

export default function LoginForm({ contaCriada = false, senhaRedefinida = false, destino }: LoginFormProps) {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [senha, setSenha] = useState("")
  const [erros, setErros] = useState<Erros>({})
  const [enviando, setEnviando] = useState(false)

  function validar(): Erros {
    const novos: Erros = {}
    if (!REGEX_EMAIL.test(email.trim())) novos.email = "Digite um e-mail válido."
    if (!senha) novos.senha = "Digite sua senha."
    return novos
  }

  async function aoEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()

    const novosErros = validar()
    setErros(novosErros)
    if (Object.keys(novosErros).length > 0) return

    setEnviando(true)
    try {
      await fazerLogin({ email: email.trim(), senha })
      router.push(destinoSeguro(destino))
      router.refresh()
    } catch (e) {
      setErros({
        geral: e instanceof Error ? e.message : "Não foi possível entrar. Tente novamente.",
      })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form onSubmit={aoEnviar} noValidate className="flex flex-col gap-4">
      {contaCriada && !erros.geral && (
        <p
          role="status"
          className="rounded-lg border border-dourado/35 bg-dourado/10 px-3 py-2 text-sm text-texto"
        >
          Conta criada com sucesso! Entre com seu e-mail e senha.
        </p>
      )}

      {senhaRedefinida && !erros.geral && (
        <p
          role="status"
          className="rounded-lg border border-dourado/35 bg-dourado/10 px-3 py-2 text-sm text-texto"
        >
          Senha alterada! Entre com a nova senha.
        </p>
      )}

      <CampoFormulario
        id="email"
        rotulo="E-mail"
        type="email"
        autoComplete="email"
        placeholder="voce@exemplo.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        erro={erros.email}
      />

      <CampoFormulario
        id="senha"
        rotulo="Senha"
        type="password"
        autoComplete="current-password"
        value={senha}
        onChange={(e) => setSenha(e.target.value)}
        erro={erros.senha}
      />

      <Link
        href="/esqueci-senha"
        className="-mt-2 self-end text-sm font-semibold text-dourado hover:underline"
      >
        Esqueci minha senha
      </Link>

      {erros.geral && (
        <p role="alert" className="text-sm text-erro">
          {erros.geral}
        </p>
      )}

      <button
        type="submit"
        disabled={enviando}
        className="mt-2 rounded-lg bg-botao px-4 py-2.5 font-semibold text-botao-texto transition-colors hover:bg-botao-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foco disabled:cursor-not-allowed disabled:opacity-60"
      >
        {enviando ? "Entrando..." : "Entrar"}
      </button>

      <p className="text-center text-sm text-texto-suave">
        Ainda não tem conta?{" "}
        <Link
          href="/cadastro"
          className="font-semibold text-dourado hover:underline"
        >
          Criar conta
        </Link>
      </p>
    </form>
  )
}