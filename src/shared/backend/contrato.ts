import type {
  ConfigApp, Convite, Equipe, EstadoQuiz, Foto, InstagramPublico, Papel, Participacao, PerguntaQuiz, Recado, Remetente,
  ResultadoQuiz, Sorteio, StatusParticipacao, TipoRecado,
} from '../tipos'

export type Cancelar = () => void
export type Parcial<T> = { [K in keyof T]?: T[K] extends unknown[] ? T[K] : T[K] extends object ? Parcial<T[K]> : T[K] }

export interface NovoRecado extends Remetente { tipo: TipoRecado; texto: string; musica: Recado['musica'] }
export interface NovaFoto extends Remetente { instagram: string; legenda: string }
export interface NovaParticipacao {
  nome: string
  clube: string
  cidade: string
  pais: string
  instagram: string
  semInstagram: boolean
  checks: Participacao['checks']
  resposta: string
}

/**
 * Tudo o que as telas podem fazer com os dados.
 * Existem duas implementações: Firebase (produção) e Demonstração (dados só no navegador).
 */
export interface Backend {
  demo: boolean

  // Sessão do ouvinte (login invisível) e da equipe
  garantirUid(): Promise<string>
  observarEquipe(cb: (e: Equipe | null) => void): Cancelar
  entrarEquipe(email: string, senha: string): Promise<void>
  sairEquipe(): Promise<void>
  definirPapel(email: string, papel: Papel | null): Promise<void>
  criarConvite(papel: Papel, horas: number, maxUsos: number): Promise<Convite>
  observarConvites(cb: (c: Convite[]) => void): Cancelar
  revogarConvite(id: string): Promise<void>
  aceitarConvite(token: string, dados: { nome: string; email: string; senha: string }): Promise<void>

  // Configuração geral (ao vivo, meta, avisos, marcas, telão)
  observarConfig(cb: (c: ConfigApp) => void): Cancelar
  salvarConfig(patch: Parcial<ConfigApp>): Promise<void>
  observarInstagram(cb: (i: InstagramPublico) => void): Cancelar
  salvarTokenInstagram(conta: 'radio' | 'catau', token: string): Promise<void>
  enviarArquivoMarca(arquivo: File, nome: string): Promise<string>

  // Recados (com indicação de música opcional)
  criarRecado(r: NovoRecado): Promise<void>
  observarMeusRecados(cb: (r: Recado[]) => void): Cancelar
  observarRecadosLidos(cb: (r: Recado[]) => void): Cancelar
  observarRecadosEquipe(cb: (r: Recado[]) => void): Cancelar
  atualizarRecado(id: string, patch: Partial<Recado>): Promise<void>

  // Fotos
  enviarFoto(arquivo: File, dados: NovaFoto): Promise<void>
  observarFotosAprovadas(cb: (f: Foto[]) => void): Cancelar
  observarMinhasFotos(cb: (f: Foto[]) => void): Cancelar
  observarFotosEquipe(cb: (f: Foto[]) => void): Cancelar
  atualizarFoto(id: string, patch: Partial<Foto>): Promise<void>
  removerFoto(foto: Foto): Promise<void>

  // Concursos
  observarSorteios(cb: (s: Sorteio[]) => void, incluirRascunhos?: boolean): Cancelar
  salvarSorteio(s: Partial<Sorteio>): Promise<string>
  participar(sorteioId: string, dados: NovaParticipacao, foto?: File): Promise<void>
  observarMinhaParticipacao(sorteioId: string, cb: (p: Participacao | null) => void): Cancelar
  observarParticipacoes(sorteioId: string, cb: (p: Participacao[]) => void): Cancelar
  chamarCandidato(sorteioId: string): Promise<Participacao | null>
  definirResultado(sorteioId: string, uid: string, status: StatusParticipacao): Promise<void>
  marcarRetirado(sorteioId: string, uid: string, retirado: boolean): Promise<void>
  buscarPorQr(texto: string): Promise<{ sorteio: Sorteio; participacao: Participacao } | null>

  // Quiz (as respostas certas ficam só no servidor)
  lerPerguntasQuiz(sorteioId: string): Promise<PerguntaQuiz[]>
  salvarPerguntasQuiz(sorteioId: string, perguntas: PerguntaQuiz[]): Promise<void>
  iniciarQuiz(sorteioId: string): Promise<EstadoQuiz>
  responderQuiz(sorteioId: string, opcao: number | null): Promise<EstadoQuiz>
  abandonarQuiz(sorteioId: string): void
  observarRanking(sorteioId: string, cb: (r: ResultadoQuiz[]) => void): Cancelar
  observarMeuResultado(sorteioId: string, cb: (r: ResultadoQuiz | null) => void): Cancelar
}

export const textoQr = (sorteioId: string, uid: string, codigo: string) => `RPJ1:${sorteioId}:${uid}:${codigo}`
export function lerQr(texto: string) {
  const m = /^RPJ1:([\w-]+):([\w-]+):([\w-]+)$/.exec(texto.trim())
  return m ? { sorteioId: m[1], uid: m[2], codigo: m[3] } : null
}

export function codigoAleatorio(tam = 16) {
  const a = new Uint8Array(tam)
  crypto.getRandomValues(a)
  return Array.from(a, (b) => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('')
}

/** Mescla profunda simples (para salvar só parte da config). */
export function mesclar<T>(base: T, patch: unknown): T {
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) return (patch === undefined ? base : (patch as T))
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) }
  for (const [k, v] of Object.entries(patch as Record<string, unknown>)) {
    out[k] = v && typeof v === 'object' && !Array.isArray(v) ? mesclar(out[k] ?? {}, v) : v
  }
  return out as T
}

/** Ranking do quiz: mais acertos primeiro; empate, quem foi mais rápido. */
export const ordenarRanking = (r: ResultadoQuiz[]) => [...r].sort((a, b) => b.acertos - a.acertos || a.tempoMs - b.tempoMs)

/** Embaralha (Fisher–Yates). */
export function embaralhar<T>(lista: T[]): T[] {
  const a = [...lista]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}
