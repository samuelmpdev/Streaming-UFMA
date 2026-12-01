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
                className="self-start rounded-lg border border-[#f87171]/60 px-4 py-2.5 text-sm font-bold text-[#fca5a5] transition-colors hover:bg-[#f87171]/10"
            >
                Excluir minha conta
            </button>
        )
    }

    return (
        <form action={acao} className="flex flex-col gap-4">
            <p role="alert" className="text-sm font-semibold text-[#fff9f3]">
                Tem certeza? Sua conta será apagada e você sairá da plataforma.
            </p>

            <Mensagens estado={estado} />

            <div className="flex flex-wrap gap-3">
                <button
                    type="submit"
                    disabled={pendente}
                    className="rounded-lg bg-[#dc2626] px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#b91c1c] disabled:opacity-60"
                >
                    {pendente ? "Excluindo…" : "Sim, excluir"}
                </button>
                <button
                    type="button"
                    onClick={() => setConfirmando(false)}
                    disabled={pendente}
                    className="rounded-lg border border-[#604052] px-4 py-2.5 text-sm font-bold text-[#fff9f3] transition-colors hover:bg-[#432335]"
                >
                    Cancelar
                </button>
            </div>
        </form>
    )
}