import radioEscuro from '../assets/marcas/radio-escuro.svg'
import radioClaro from '../assets/marcas/radio-claro.svg'
import catauLogoBranco from '../assets/marcas/catau-logo-branco.svg'
import catauLogoPreto from '../assets/marcas/catau-logo-preto.svg'
import seloPt from '../assets/marcas/campori-pt-selo.webp'
import seloEs from '../assets/marcas/campori-es-selo.webp'
import trunfoPt from '../assets/marcas/campori-pt-trunfo.webp'
import trunfoEs from '../assets/marcas/campori-es-trunfo.webp'
import type { ConfigApp, Idioma } from '../tipos'

/** Logo da Rádio Perfil Jovem (vetor): letras brancas no escuro, letras pretas no claro. */
export function LogoRadio({ tamanho = 56, gira = false, sempreEscuro = false }: { tamanho?: number; gira?: boolean; sempreEscuro?: boolean }) {
  const cls = gira ? 'logo-gira' : ''
  return (
    <span className="relative inline-block flex-none" style={{ width: tamanho, height: tamanho }}>
      <img src={radioEscuro} alt="Rádio Perfil Jovem" className={`h-full w-full ${sempreEscuro ? '' : 'hidden dark:block'} ${cls}`} />
      {!sempreEscuro && <img src={radioClaro} alt="Rádio Perfil Jovem" className={`h-full w-full dark:hidden ${cls}`} />}
    </span>
  )
}

/** Logo horizontal da Catau Camping (proporção ~3,1 : 1). */
export function LogoCatau({ altura = 30, branco = false }: { altura?: number; branco?: boolean }) {
  return (
    <span className="inline-flex flex-none items-center" style={{ height: altura }} role="img" aria-label="Catau Camping">
      <img src={catauLogoBranco} alt="" className={`h-full w-auto ${branco ? '' : 'hidden dark:block'}`} />
      {!branco && <img src={catauLogoPreto} alt="" className="h-full w-auto dark:hidden" />}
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
