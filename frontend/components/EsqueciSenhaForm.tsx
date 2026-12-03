"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import CampoFormulario from "@/components/CampoFormulario"
import { pedirRedefinicaoSenha } from "@/lib/auth"

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function EsqueciSenhaForm() {
  const [email, setEmail] = useState("")
  const [erroEmail, setErroEmail] = useState<string>()
  const [erroGeral, setErroGeral] = useState<string>()
  const [enviando, setEnviando] = useState(false)
  const [enviado, setEnviado] = useState(false)

  async function aoEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    setErroGeral(undefined)

    if (!REGEX_EMAIL.test(email.trim())) {
      setErroEmail("Digite um e-mail válido.")
      return
    }
    setErroEmail(undefined)

    setEnviando(true)
    try {
      await pedirRedefinicaoSenha(email)
      setEnviado(true)
    } catch (e) {
      setErroGeral(e instanceof Error ? e.message : "Não foi possível enviar o link. Tente novamente.")
    } finally {
      setEnviando(false)
    }
  }

  if (enviado) {
    return (
      <div className="flex flex-col gap-4">
        <p
          role="status"
          className="rounded-lg border border-dourado/35 bg-dourado/10 px-3 py-2 text-sm text-texto"
        >
          Se existir uma conta com <strong>{email.trim()}</strong>, enviamos um link para criar uma senha nova.
          Ele vale por 30 minutos. Confira também a caixa de spam.
        </p>
        <Link href="/login" className="text-center text-sm font-semibold text-dourado hover:underline">
          Voltar para o login
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={aoEnviar} noValidate className="flex flex-col gap-4">
      <p className="text-sm text-texto-suave">
        Digite o e-mail da sua conta. Vamos enviar um link para você criar uma senha nova.
      </p>

      <CampoFormulario
        id="email"
        rotulo="E-mail"
        type="email"
        autoComplete="email"
        placeholder="voce@exemplo.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        erro={erroEmail}
      />

      {erroGeral && (
        <p role="alert" className="text-sm text-erro">
          {erroGeral}
        </p>
      )}

      <button
        type="submit"
        disabled={enviando}
        className="mt-2 rounded-lg bg-botao px-4 py-2.5 font-semibold text-botao-texto transition-colors hover:bg-botao-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foco disabled:cursor-not-allowed disabled:opacity-60"
      >
        {enviando ? "Enviando..." : "Enviar link"}
      </button>

      <p className="text-center text-sm text-texto-suave">
        Lembrou a senha?{" "}
        <Link href="/login" className="font-semibold text-dourado hover:underline">
          Entrar
        </Link>
      </p>
    </form>
  )
}
