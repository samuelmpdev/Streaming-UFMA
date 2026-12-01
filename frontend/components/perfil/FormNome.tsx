"use client"

import { useActionState } from "react";
import { atualizarNome, type EstadoFormulario } from "@/app/perfil/acoes";
import CampoFormulario from "@/components/CampoFormulario";
import { BotaoEnviar, Mensagens } from "@/components/perfil/partes";

type Props = {
    nomeAtual: string
    email: string
}

export default function FormNome({ nomeAtual, email }: Props) {
    const [estado, acao, pendente] = useActionState<EstadoFormulario, FormData>(atualizarNome, {})

    return (
        <form action={acao} className="flex flex-col gap-4">
            <CampoFormulario
                id="nome"
                rotulo="Nome"
                type="text"
                autoComplete="name"
                defaultValue={nomeAtual}
                erro={estado.erros?.nome}
            />
            <CampoFormulario id="email" rotulo="E-mail" type="email" value={email} readOnly disabled />

            <Mensagens estado={estado} />
            <BotaoEnviar pendente={pendente} texto="Salvar nome" textoPendente="Salvando…" />
        </form>
    )
}