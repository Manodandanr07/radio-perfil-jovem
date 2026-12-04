import radioEscuro from '../assets/marcas/radio-escuro.svg'
import radioClaro from '../assets/marcas/radio-claro.png'
import catauLogoBranco from '../assets/marcas/catau-logo-branco.svg'
import catauLogoPreto from '../assets/marcas/catau-logo-preto.svg'
import catauSimboloBranco from '../assets/marcas/catau-simbolo-branco.svg'
import catauSimboloPreto from '../assets/marcas/catau-simbolo-preto.svg'
import seloPt from '../assets/marcas/campori-pt-selo.webp'
import seloEs from '../assets/marcas/campori-es-selo.webp'
import trunfoPt from '../assets/marcas/campori-pt-trunfo.webp'
import trunfoEs from '../assets/marcas/campori-es-trunfo.webp'
import type { ConfigApp, Idioma } from '../tipos'

/** Logo da Rádio Perfil Jovem. Versão branca no escuro, versão com contorno preto no claro. */
export function LogoRadio({ tamanho = 56, gira = false }: { tamanho?: number; gira?: boolean }) {
  const cls = gira ? 'logo-gira' : ''
  return (
    <span className="relative inline-block flex-none" style={{ width: tamanho, height: tamanho }}>
      <img src={radioEscuro} alt="Rádio Perfil Jovem" className={`hidden h-full w-full dark:block ${cls}`} />
      <img src={radioClaro} alt="Rádio Perfil Jovem" className={`h-full w-full dark:hidden ${cls}`} />
    </span>
  )
}

/** Logo da Catau Camping: alterna suavemente entre o símbolo (nó) e o logo completo. */
export function LogoCatau({ altura = 30 }: { altura?: number }) {
  // logo horizontal ~ 3.1 : 1
  const largura = Math.round(altura * 3.1)
  return (
    <span className="relative inline-block flex-none" style={{ width: largura, height: altura }} role="img" aria-label="Catau Camping">
      <span className="catau-a absolute inset-0 flex items-center justify-end">
        <img src={catauSimboloBranco} alt="" className="hidden h-full dark:block" />
        <img src={catauSimboloPreto} alt="" className="h-full dark:hidden" />
      </span>
      <span className="catau-b absolute inset-0 flex items-center justify-end">
        <img src={catauLogoBranco} alt="" className="hidden h-full dark:block" />
        <img src={catauLogoPreto} alt="" className="h-full dark:hidden" />
      </span>
    </span>
  )
}

export const LOGOS_CATAU = { catauLogoBranco, catauLogoPreto }

/** Selo ou trunfo do Campori. O estúdio pode trocar as imagens; sem troca, usa a arte padrão. */
export function urlCampori(marcas: ConfigApp['marcas'], idioma: Idioma, tipo: 'selo' | 'trunfo') {
  if (tipo === 'selo') return (idioma === 'es' ? marcas.seloEs : marcas.seloPt) || (idioma === 'es' ? seloEs : seloPt)
  return (idioma === 'es' ? marcas.trunfoEs : marcas.trunfoPt) || (idioma === 'es' ? trunfoEs : trunfoPt)
}
export const CAMPORI_PADRAO = { seloPt, seloEs, trunfoPt, trunfoEs }
