export const CHAVE_ALTO_CONTRASTE = "ufmaplay-alto-contraste"
export const CLASSE_ALTO_CONTRASTE = "alto-contraste"
const EVENTO = "ufmaplay:alto-contraste"

export const SCRIPT_ALTO_CONTRASTE = `try{if(localStorage.getItem("${CHAVE_ALTO_CONTRASTE}")==="1")document.documentElement.classList.add("${CLASSE_ALTO_CONTRASTE}")}catch(e){}`

export function altoContrasteLigado() {
  return document.documentElement.classList.contains(CLASSE_ALTO_CONTRASTE)
}

export function alternarAltoContraste() {
  const ligado = document.documentElement.classList.toggle(CLASSE_ALTO_CONTRASTE)
  try {
    localStorage.setItem(CHAVE_ALTO_CONTRASTE, ligado ? "1" : "0")
  } catch {
    // navegador sem localStorage (aba anônima restrita): vale só nesta visita
  }
  window.dispatchEvent(new Event(EVENTO))
}

export function observarAltoContraste(aoMudar: () => void) {
  window.addEventListener(EVENTO, aoMudar)
  return () => window.removeEventListener(EVENTO, aoMudar)
}
