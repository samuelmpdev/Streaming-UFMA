export const PAGINAS_SEM_MENU = ["/login", "/cadastro", "/esqueci-senha", "/redefinir-senha"]

export function semMenu(pathname: string) {
  return PAGINAS_SEM_MENU.some((p) => pathname === p || pathname.startsWith(`${p}/`))
}
