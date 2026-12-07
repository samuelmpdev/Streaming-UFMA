import Link from "next/link";
import { anoDe, formatarDuracaoSegundos, rotuloTipo } from "@/lib/formatar";
import type { MidiaResumo } from "@/types/midia";

type Props = {
    midia: MidiaResumo
    prioridade?: boolean
    origem?: Origem
}

export type Origem = "inicio" | "meio" | "fim"

const CLASSE_ORIGEM = {
    inicio: "origin-left",
    meio: "origin-center",
    fim: "origin-right",
}

const CLASSE_LARGURA = {
    inicio: "group-hover/card:-right-[40%] group-focus-within/card:-right-[40%]",
    meio: "group-hover/card:-left-[20%] group-hover/card:-right-[20%] group-focus-within/card:-left-[20%] group-focus-within/card:-right-[20%]",
    fim: "group-hover/card:-left-[40%] group-focus-within/card:-left-[40%]",
}

export default function CardTrilho({ midia, prioridade = false, origem = "meio" }: Props) {
    const ano = anoDe(midia.dataLancamento)
    const duracao = formatarDuracaoSegundos(midia.duracaoSegundos)
    const genero = midia.generos[0]
    const rotulo = rotuloTipo(midia.tipo)
    const detalhes = [ano, duracao, genero].filter(Boolean).join(" · ")

    return (
        <article className="group/card relative z-0 hover:z-20 focus-within:z-20">
            <div
                className={`relative transition-transform duration-300 ease-out group-hover/card:scale-[1.12] group-hover/card:delay-300 group-focus-within/card:scale-[1.12] motion-reduce:transition-none motion-reduce:group-hover/card:scale-100 motion-reduce:group-focus-within/card:scale-100 ${CLASSE_ORIGEM[origem]}`}
            >
                <div className="aspect-[3/4]" aria-hidden="true" />

                <div
                    className={`absolute inset-y-0 left-0 right-0 overflow-hidden rounded-lg bg-superficie shadow-lg ring-1 ring-inset ring-dourado/20 transition-[left,right,box-shadow] duration-300 ease-out group-hover/card:shadow-[0_20px_45px_rgba(0,0,0,.65)] group-hover/card:delay-300 motion-reduce:transition-none ${CLASSE_LARGURA[origem]}`}
                >
                    {midia.urlPoster ? (
                        // eslint-disable-next-line @next/next/no-img-element -- pôster já vem otimizado do bucket
                        <img
                            src={midia.urlPoster}
                            alt=""
                            width={300}
                            height={400}
                            loading={prioridade ? "eager" : "lazy"}
                            fetchPriority={prioridade ? "high" : "auto"}
                            decoding="async"
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <div className="flex h-full items-center justify-center p-4 text-center text-lg font-bold leading-snug text-dourado">
                            {midia.titulo}
                        </div>
                    )}

                    <span className="absolute left-3 top-3 rounded border border-dourado-claro/25 bg-vinho/90 px-2 py-1 text-[9px] font-extrabold uppercase tracking-wider text-texto">
                        {rotulo}
                    </span>

                    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-1 bg-linear-to-t from-black/95 via-black/80 to-transparent p-3 pt-14 opacity-0 transition-opacity duration-200 group-hover/card:pointer-events-auto group-hover/card:opacity-100 group-hover/card:delay-300 group-focus-within/card:pointer-events-auto group-focus-within/card:opacity-100">
                        <p className="line-clamp-2 text-[13px] font-bold leading-snug text-white">{midia.titulo}</p>
                        {detalhes && <p className="text-[10px] text-white/80">{detalhes}</p>}

                        <div className="mt-1.5 flex items-center gap-2">
                            <Link
                                href={`/assistir/${midia.midiaId}`}
                                aria-label={`Assistir ${midia.titulo}`}
                                className="relative z-10 grid h-8 w-8 place-items-center rounded-full bg-botao text-botao-texto transition-colors hover:bg-botao-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foco"
                            >
                                <svg viewBox="0 0 24 24" aria-hidden="true" className="ml-0.5 h-3.5 w-3.5 fill-current">
                                    <path d="m8 5 12 7-12 7V5Z" />
                                </svg>
                            </Link>
                            <span className="grid h-8 w-8 place-items-center rounded-full border border-white/60 text-white" aria-hidden="true">
                                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                                    <path d="m6 9 6 6 6-6" />
                                </svg>
                            </span>
                            <span className="text-[10px] font-semibold text-white/80">Detalhes</span>
                        </div>
                    </div>

                    <Link
                        href={`/catalogo/${midia.midiaId}`}
                        aria-label={`${midia.titulo}, ${rotulo}${ano ? ` de ${ano}` : ""}: ver detalhes`}
                        className="absolute inset-0 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-foco"
                    />
                </div>
            </div>

            <div className="transition-opacity duration-200 group-hover/card:opacity-0 group-hover/card:delay-300 group-focus-within/card:opacity-0" aria-hidden="true">
                <h3 className="mt-3 truncate text-sm font-bold leading-snug">{midia.titulo}</h3>
                <p className="mt-1 truncate text-xs text-texto-suave">{[ano, genero].filter(Boolean).join(" · ")}</p>
            </div>
        </article>
    )
}