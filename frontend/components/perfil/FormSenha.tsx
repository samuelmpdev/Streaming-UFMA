"use client"

import { useActionState } from "react";
import { alterarSenha, type EstadoFormulario } from "@/app/perfil/acoes";
import CampoFormulario from "@/components/CampoFormulario";
import { BotaoEnviar, Mensagens } from "@/components/perfil/partes";

export default function FormSenha() {
    const [estado, acao, pendente] = useActionState<EstadoFormulario, FormData>(alterarSenha, {})

    return (
        <form action={acao} className="flex flex-col gap-4">
            <CampoFormulario
                id="senhaAtual"
                rotulo="Senha atual"
                type="password"
                autoComplete="current-password"
                erro={estado.erros?.senhaAtual}
            />
            <CampoFormulario
                id="novaSenha"
                rotulo="Nova senha"
                type="password"
                autoComplete="new-password"
                erro={estado.erros?.novaSenha}
            />
            <CampoFormulario
                id="confirmarSenha"
                rotulo="Confirmar nova senha"
                type="password"
                autoComplete="new-password"
                erro={estado.erros?.confirmarSenha}
            />

            <Mensagens estado={estado} />
            <BotaoEnviar pendente={pendente} texto="Trocar senha" textoPendente="Trocando…" />
        </form>
    )
}