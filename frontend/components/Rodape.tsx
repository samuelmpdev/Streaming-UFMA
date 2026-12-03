import Link from "next/link";

export default function Rodape() {
    return (
        <footer id="rodape" tabIndex={-1} className="mt-auto border-t border-borda bg-fundo-elevado text-sm outline-none">
            <div className="mx-auto grid w-full max-w-[1470px] gap-10 px-4 py-12 sm:grid-cols-[1.6fr_1fr_1fr] sm:px-8 lg:px-12">
                <div>
                    <span className="text-2xl font-black tracking-tight text-texto">
                        UFMA<span className="ml-1 text-[0.79em] tracking-wide text-dourado">PLAY.</span>
                    </span>
                    <p className="mt-3 max-w-sm leading-relaxed text-texto-suave">
                        Catálogo audiovisual universitário: filmes, documentários e curtas produzidos no Maranhão.
                    </p>
                </div>

                <nav aria-labelledby="rodape-explore">
                    <h2 id="rodape-explore" className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.16em] text-dourado">
                        Explore
                    </h2>
                    <ul className="flex flex-col gap-2">
                        <li><Link href="/catalogo" className={estiloLink}>Catálogo</Link></li>
                        <li><Link href="/minha-lista" className={estiloLink}>Minha Lista</Link></li>
                        <li><Link href="/perfil" className={estiloLink}>Perfil</Link></li>
                    </ul>
                </nav>

                <nav aria-labelledby="rodape-institucional">
                    <h2 id="rodape-institucional" className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.16em] text-dourado">
                        Institucional
                    </h2>
                    <ul className="flex flex-col gap-2">
                        <li>
                            <a href="https://portalpadrao.ufma.br" target="_blank" rel="noopener noreferrer" className={estiloLink}>
                                Portal da UFMA <span className="sr-only">(abre em nova aba)</span>
                                <span aria-hidden="true"> ↗</span>
                            </a>
                        </li>
                        <li>
                            <a href="https://www.gov.br/ds" target="_blank" rel="noopener noreferrer" className={estiloLink}>
                                Padrão Digital de Governo <span className="sr-only">(abre em nova aba)</span>
                                <span aria-hidden="true"> ↗</span>
                            </a>
                        </li>
                    </ul>
                </nav>
            </div>

            <div className="border-t border-borda">
                <p className="mx-auto w-full max-w-[1470px] px-4 py-5 text-xs text-texto-discreto sm:px-8 lg:px-12">
                    Projeto acadêmico da disciplina Laboratório de Programação · Universidade Federal do Maranhão. Não é um
                    serviço oficial da universidade.
                </p>
            </div>
        </footer>
    )
}

const estiloLink = "text-texto-suave underline-offset-4 hover:text-texto hover:underline focus-visible:outline-2 focus-visible:outline-foco"
