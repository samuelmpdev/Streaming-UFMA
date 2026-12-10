"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

type Props = {
  className?: string
}

const ESTILO_PADRAO =
  "rounded-md border border-borda bg-superficie px-3 py-1.5 text-xs font-bold text-texto transition-colors hover:bg-superficie-hover disabled:opacity-60"

export default function BotaoSair({ className = ESTILO_PADRAO }: Props) {
  const router = useRouter()
  const [saindo, setSaindo] = useState(false)

  async function sair() {
    setSaindo(true)
    try {
      await fetch("/api/auth/logout", { method: "POST" })
    } finally {
      router.push("/catalogo")
      router.refresh()
    }
  }

  return (
    <button type="button" onClick={sair} disabled={saindo} className={className}>
      {saindo ? "Saindo…" : "Sair"}
    </button>
  )
}