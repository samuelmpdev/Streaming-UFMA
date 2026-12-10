import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Geist, Geist_Mono } from "next/font/google";
import BarraInstitucional from "@/components/BarraInstitucional";
import Cabecalho from "@/components/Cabecalho";
import FaixaConvidado from "@/components/FaixaConvidado";
import Rodape from "@/components/Rodape";
import { SCRIPT_ALTO_CONTRASTE } from "@/lib/alto-contraste";
import { COOKIE_ACCESS, tokenValido } from "@/lib/sessao";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "UFMA Play",
  description: "Catálogo audiovisual da UFMA: filmes, documentários e curtas.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // o proxy ja renovou o token se precisou, entao aqui basta olhar se ainda vale
  const logado = tokenValido((await cookies()).get(COOKIE_ACCESS)?.value, 0)

  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_ALTO_CONTRASTE }} />
      </head>
      <body className="min-h-full flex flex-col">
        <BarraInstitucional />
        <Cabecalho logado={logado} />
        {!logado && <FaixaConvidado />}
        <div id="conteudo" tabIndex={-1} className="flex flex-1 flex-col outline-none">
          {children}
        </div>
        <Rodape />
      </body>
    </html>
  );
}