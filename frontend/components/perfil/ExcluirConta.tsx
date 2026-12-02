"use client"

import { useActionState, useState } from "react";
import { excluirConta, type EstadoFormulario } from "@/app/perfil/acoes";
import { Mensagens } from "@/components/perfil/partes";

export default function ExcluirConta() {
    const [estado, acao, pendente] = useActionState<EstadoFormulario>(excluirConta, {})
    const [confirmando, setConfirmando] = useState(false)

    if (!confirmando) {
        return (
            <button
                type="button"
                onClick={() => setConfirmando(true)}
                className="self-start rounded-lg border border-erro/60 px-4 py-2.5 text-sm font-bold text-erro-claro transition-colors hover:bg-erro/10"
            >
                Excluir minha conta
            </button>
        )
    }

    return (
        <form action={acao} className="flex flex-col gap-4">
            <p role="alert" className="text-sm font-semibold text-texto">
                Tem certeza? Sua conta será apagada e você sairá da plataforma.
            </p>

            <Mensagens estado={estado} />

            <div className="flex flex-wrap gap-3">
                <button
                    type="submit"
                    disabled={pendente}
                    className="rounded-lg bg-perigo px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-perigo-hover disabled:opacity-60"
                >
                    {pendente ? "Excluindo…" : "Sim, excluir"}
                </button>
                <button
                    type="button"
                    onClick={() => setConfirmando(false)}
                    disabled={pendente}
                    className="rounded-lg border border-borda px-4 py-2.5 text-sm font-bold text-texto transition-colors hover:bg-superficie-hover"
                >
                    Cancelar
                </button>
            </div>
        </form>
    )
}
