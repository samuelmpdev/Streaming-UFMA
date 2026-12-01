"use server"

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { chamarBackend } from "@/lib/backend-autenticado";
import { COOKIE_ACCESS, COOKIE_REFRESH } from "@/lib/sessao";
import type { Usuario } from "@/types/usuario";

export type EstadoFormulario = {
  sucesso?: string
  erro?: string
  erros?: Record<string, string>
}

const TAMANHO_MINIMO_SENHA = 8

export async function atualizarNome(_anterior: EstadoFormulario, dados: FormData): Promise<EstadoFormulario> {
  const nome = String(dados.get("nome") ?? "").trim()

  if (nome.length < 2) return { erros: { nome: "Digite seu nome." } }
  if (nome.length > 100) return { erros: { nome: "O nome deve ter no máximo 100 caracteres." } }

  const resposta = await chamarBackend<Usuario>("/usuario", { method: "PUT", corpo: { nome } })

  if (!resposta.ok) {
    return { erro: resposta.mensagem ?? "Não foi possível salvar o nome. Tente novamente." }
  }

  revalidatePath("/perfil")
  return { sucesso: "Nome atualizado." }
}

export async function alterarSenha(_anterior: EstadoFormulario, dados: FormData): Promise<EstadoFormulario> {
  const senha = String(dados.get("senhaAtual") ?? "")
  const novaSenha = String(dados.get("novaSenha") ?? "")
  const confirmacao = String(dados.get("confirmarSenha") ?? "")

  const erros: Record<string, string> = {}
  if (!senha) erros.senhaAtual = "Digite sua senha atual."
  if (novaSenha.length < TAMANHO_MINIMO_SENHA)
    erros.novaSenha = `A nova senha precisa ter pelo menos ${TAMANHO_MINIMO_SENHA} caracteres.`
  else if (novaSenha === senha) erros.novaSenha = "A nova senha precisa ser diferente da atual."
  if (confirmacao !== novaSenha) erros.confirmarSenha = "As senhas não são iguais."
  if (Object.keys(erros).length > 0) return { erros }

  const resposta = await chamarBackend("/usuario/me/password", { method: "PUT", corpo: { senha, novaSenha } })

  if (!resposta.ok) {
    if (resposta.status === 401) return { erros: { senhaAtual: "Senha atual incorreta." } }
    if (resposta.status === 400) return { erros: { senhaAtual: "Senha atual incorreta." } }
    return { erro: resposta.mensagem ?? "Não foi possível trocar a senha. Tente novamente." }
  }

  return { sucesso: "Senha alterada." }
}

export async function excluirConta(): Promise<EstadoFormulario> {
  const resposta = await chamarBackend("/usuario", { method: "DELETE" })

  if (!resposta.ok) {
    return { erro: resposta.mensagem ?? "Não foi possível excluir a conta. Tente novamente." }
  }

  const jar = await cookies()
  jar.delete(COOKIE_ACCESS)
  jar.delete(COOKIE_REFRESH)
  redirect("/login")
}