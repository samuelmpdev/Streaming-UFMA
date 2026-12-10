"use client"

import { useState } from "react";
import { idVideoEduplay, urlPlayerUfma } from "@/lib/eduplay";

type Props = {
    src: string | null | undefined
    titulo: string
    poster?: string | null
}

// Vídeos do UIRA ficam no EduPlay (RNP). O próprio player deles roda dentro de um iframe.
function ehEmbedEduplay(src: string) {
    try {
        const url = new URL(src)
        return url.hostname === "eduplay.rnp.br" && url.pathname.includes("/embed/")
    } catch {
        return false
    }
}

function ehArquivoDeVideo(src: string) {
    return /\.(mp4|webm|ogg)(\?|$)/i.test(src)
}

const moldura =
    "relative mx-auto aspect-video w-full max-w-[1120px] overflow-hidden rounded-md border border-borda-forte bg-black shadow-[0_18px_50px_rgba(17,4,12,.40)] sm:rounded-xl"

export default function VideoPlayer({ src, titulo, poster }: Props) {
    const [falhou, setFalhou] = useState(false)

    if (!src) {
        return (
            <>
                <div className={moldura}>
                    <Capa poster={poster} />
                </div>
                <Aviso>
                    <strong className="text-texto">Vídeo indisponível:</strong> esta produção ainda não tem um
                    vídeo cadastrado.
                </Aviso>
            </>
        )
    }

    if (ehEmbedEduplay(src)) {
        // abre direto no player da UFMA, na mesma aba (la nao da para ter seta, so o voltar do navegador)
        return (
            <>
                <div className={moldura}>
                    <Capa poster={poster} />
                    <div className="absolute inset-0 flex items-center justify-center p-6">
                        <a
                            href={urlPlayerUfma(idVideoEduplay(src)!)}
                            className="inline-flex min-h-[52px] items-center gap-3 rounded-md bg-botao px-6 text-sm font-extrabold text-botao-texto shadow-lg transition hover:-translate-y-0.5 hover:bg-botao-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foco"
                        >
                            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-current">
                                <path d="m8 5 12 7-12 7V5Z" />
                            </svg>
                            Assistir
                        </a>
                    </div>
                </div>
                <Aviso>
                    O vídeo abre no player da UFMA (EduPlay), nesta mesma aba. Para voltar, use o botão voltar do navegador.
                </Aviso>
            </>
        )
    }

    if (ehArquivoDeVideo(src)) {
        return (
            <>
                <div className={moldura}>
                    <video
                        controls
                        playsInline
                        preload="metadata"
                        poster={poster ?? undefined}
                        aria-label={`Player de vídeo: ${titulo}`}
                        onError={() => setFalhou(true)}
                        className="h-full w-full bg-black object-contain"
                    >
                        <source src={src} onError={() => setFalhou(true)} />
                        Seu navegador não suporta vídeo HTML5.
                    </video>
                </div>
                {falhou && (
                    <Aviso>
                        O vídeo não pôde ser carregado. Verifique sua conexão — o restante da página continua disponível.
                    </Aviso>
                )}
            </>
        )
    }

    // Outra plataforma: abre na página de origem
    return (
        <>
            <div className={moldura}>
                <Capa poster={poster} />
                <div className="absolute inset-0 flex items-center justify-center">
                    <a
                        href={src}
                        className="rounded-md bg-botao px-5 py-3 text-sm font-extrabold text-botao-texto hover:bg-botao-hover"
                    >
                        Assistir na plataforma de origem
                    </a>
                </div>
            </div>
        </>
    )
}

// Enquanto o servidor consulta o EduPlay: o pôster desfocado com um indicador de carregamento
export function PlayerCarregando({ poster }: { poster?: string | null }) {
    return (
        <div className={moldura}>
            <Capa poster={poster} />
            <div className="absolute inset-0 flex items-center justify-center" role="status">
                <span className="h-12 w-12 animate-spin rounded-full border-4 border-dourado/30 border-t-dourado" />
                <span className="sr-only">Carregando o player…</span>
            </div>
        </div>
    )
}

function Capa({ poster }: { poster?: string | null }) {
    if (!poster) return <div className="absolute inset-0 bg-fundo" />
    return (
        // eslint-disable-next-line @next/next/no-img-element -- só um fundo desfocado enquanto o player carrega
        <img src={poster} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-md" />
    )
}

function Aviso({ children }: { children: React.ReactNode }) {
    return (
        <div
            role="status"
            className="mx-auto mt-4 flex w-full max-w-[1120px] items-start gap-3 rounded-lg border border-borda border-l-[3px] border-l-dourado bg-superficie px-5 py-4 text-[13px] leading-relaxed text-texto-suave sm:items-center"
        >
            <IconeInfo />
            <span>{children}</span>
        </div>
    )
}

function IconeInfo() {
    return (
        <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="h-[19px] w-[19px] flex-none fill-none stroke-dourado"
            strokeWidth={1.8}
            strokeLinecap="round"
        >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 11v6M12 7h.01" />
        </svg>
    )
}