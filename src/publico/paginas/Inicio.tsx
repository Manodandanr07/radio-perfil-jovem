import { Link } from 'react-router-dom'
import { ArrowRight, Camera, Gift, MessageSquareText, Music2 } from 'lucide-react'
import { api } from '../../shared/backend'
import { useAssinar } from '../../shared/hooks'
import type { Sorteio } from '../../shared/tipos'
import { BlocoCampori, BlocoCatau, CartaoMeta, CartaoNoAr, Fila, Mural } from '../comp/blocos'
import { useT } from '../i18n'

export function Inicio() {
  const { t } = useT()
  const sorteios = useAssinar<Sorteio[]>((cb) => api.observarSorteios(cb), [], [])
  const aberto = sorteios.find((s) => s.status === 'aberto')

  const atalhos = [
    { to: '/participar?aba=musica', icone: Music2, titulo: t('pedirMusica'), sub: t('pedirMusicaSub'), cor: 'bg-radio text-white' },
    { to: '/participar?aba=recado', icone: MessageSquareText, titulo: t('mandarRecado'), sub: t('recadoSub'), cor: 'bg-laranja text-white' },
    { to: '/participar?aba=foto', icone: Camera, titulo: t('enviarFoto'), sub: t('fotoSub'), cor: 'bg-ambar text-[#141414]' },
    { to: aberto ? `/sorteios/${aberto.id}` : '/sorteios', icone: Gift, titulo: aberto ? aberto.premio || t('concorrer') : t('sorteios'), sub: t('sorteioSub'), cor: 'bg-sol text-[#141414]' },
  ]

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-8 [&>*]:min-w-0">
      <div className="flex flex-col gap-6">
        <CartaoNoAr />

        <section className="grid grid-cols-2 gap-3">
          {atalhos.map(({ to, icone: Icone, titulo, sub, cor }) => (
            <Link key={titulo} to={to} className="group flex min-h-[132px] flex-col justify-between rounded-2xl border border-linha bg-superficie p-4 transition hover:border-ambar">
              <span className={`grid h-10 w-10 place-items-center rounded-xl ${cor}`}><Icone size={20} /></span>
              <span>
                <b className="block font-display text-[17px] font-black leading-tight" style={{ fontStretch: '110%' }}>{titulo}</b>
                <span className="mt-0.5 block text-xs leading-snug text-suave">{sub}</span>
              </span>
            </Link>
          ))}
        </section>

        <section>
          <div className="mb-3 flex items-end justify-between">
            <h2 className="text-lg font-black">{t('proximas')}</h2>
            <Link to="/ao-vivo" className="flex items-center gap-1 text-sm font-semibold text-suave hover:text-tinta">{t('aoVivo')} <ArrowRight size={15} /></Link>
          </div>
          <Fila max={3} />
        </section>

        <section>
          <h2 className="mb-3 text-lg font-black">{t('mural')}</h2>
          <Mural />
        </section>
      </div>

      <aside className="flex flex-col gap-6">
        <CartaoMeta />
        <BlocoCatau />
        <BlocoCampori />
      </aside>
    </div>
  )
}
