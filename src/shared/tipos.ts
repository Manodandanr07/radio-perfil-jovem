// Modelo de dados do app. Todos os horários estão em milissegundos (Date.now()).

export type Papel = 'admin' | 'moderador' | 'locutor'
export type Idioma = 'pt' | 'es'

/** Módulos que podem aparecer no telão (cada um liga/desliga na Moderação → Telão). */
export interface ConfigTelao {
  modulos: {
    fotos: boolean // fotos do mural passando no palco
    recados: boolean // recados lidos no ar
    mensagem: boolean // texto livre da equipe
    concurso: boolean // concurso aberto + ranking do quiz
    meta: boolean // meta coletiva de seguidores
    qr: boolean // QR code para entrar no app
    patrocinador: boolean // faixa da Catau Camping
  }
  /** O que fica fixo no palco. "rodizio" alterna entre fotos, recados e mensagem. */
  palco: 'rodizio' | 'fotos' | 'recados' | 'mensagem'
  /** Fotos: todas as aprovadas ou só as marcadas com estrela "no telão". */
  fotos: 'todas' | 'marcadas'
  mensagem: { titulo: string; texto: string }
  /** Recado escolhido pela equipe para ficar em destaque (cópia do texto). */
  recadoFixo: { texto: string; nome: string; origem: string } | null
  intervalo: number // segundos entre um slide e outro
}

export interface ConfigApp {
  aoVivo: {
    modo: 'off' | 'youtube' | 'audio'
    youtubeId: string
    audioUrl: string
    proxima: string // ex.: "Hoje, às 15h" — aparece quando está fora do ar
  }
  programa: { nome: string; locutor: string }
  meta: { ativa: boolean; conta: 'radio' | 'catau'; alvo: number; titulo: string; recompensa: string }
  instagram: { radio: string; catau: string }
  aviso: { ativo: boolean; texto: string; nivel: 'info' | 'urgente'; em: number | null }
  marcas: {
    // URLs enviadas pelo estúdio. Vazio = usa a arte padrão que vem no app.
    seloPt: string
    seloEs: string
    trunfoPt: string
    trunfoEs: string
    logoGiraAoVivo: boolean
  }
  telao: ConfigTelao
}

export interface InstagramPublico {
  radio: ContaInstagram | null
  catau: ContaInstagram | null
  atualizadoEm: number | null
}
export interface ContaInstagram {
  usuario: string
  seguidores: number
  ultimoPost: { id: string; link: string; imagem: string; legenda: string } | null
}

/** Quem enviou (comum a recados e fotos). */
export interface Remetente {
  nome: string
  clube: string
  cidade: string
  pais: string
}

export type TipoRecado = 'recado' | 'dedicatoria' | 'aniversario' | 'oracao' | 'achados'
export type StatusRecado = 'pendente' | 'suspeito' | 'aprovado' | 'lido' | 'depois' | 'recusado'
export interface Recado extends Remetente {
  id: string
  uid: string
  tipo: TipoRecado
  texto: string
  /** Indicação de música (opcional). A rádio pode tocar ou não. */
  musica: { titulo: string; artista: string } | null
  status: StatusRecado
  criadoEm: number
  lidoEm: number | null
}

export type StatusFoto = 'pendente' | 'aprovada' | 'recusada'
export interface Foto extends Remetente {
  id: string
  uid: string
  instagram: string
  legenda: string
  url: string
  caminho: string
  status: StatusFoto
  naTela: boolean // marcada pela equipe para passar no telão
  criadoEm: number
}

// ---------------------------------------------------------------- Concursos

/** Modelos prontos de concurso. */
export type ModeloConcurso = 'pergunta-ouro' | 'quiz' | 'foto' | 'frase'

export type StatusSorteio = 'rascunho' | 'aberto' | 'encerrado'
export interface Sorteio {
  id: string
  modelo: ModeloConcurso
  titulo: string
  premio: string
  descricao: string
  pergunta: string // pergunta de ouro feita no ar
  tema: string // foto/frase: o que a pessoa deve mandar
  regulamento: string
  status: StatusSorteio
  exigeRadio: boolean
  exigeCatau: boolean
  exigeCurtirComentar: boolean
  quiz: ConfigQuiz
  criadoEm: number
  ganhador: { uid: string; nome: string; instagram: string } | null
}

export interface ConfigQuiz {
  totalPerguntas: number // quantas perguntas cada pessoa responde (sorteadas do banco)
  segundosPorPergunta: number
  minimoAcertos: number // para entrar no ranking de classificados
  classificados: number // quantos melhores vão para a pergunta de ouro
  fechaEm: number | null // fim da janela do quiz (null = enquanto o concurso estiver aberto)
}

/** Pergunta do quiz — guardada num lugar que só a equipe e o servidor leem. */
export interface PerguntaQuiz {
  texto: string
  opcoes: string[]
  correta: number
}

/** O que o celular recebe durante o quiz (nunca inclui a resposta certa). */
export type EstadoQuiz =
  | { fase: 'pergunta'; indice: number; total: number; texto: string; opcoes: string[]; segundos: number; restanteMs: number }
  | { fase: 'fim'; acertos: number; total: number; tempoMs: number; motivo: 'concluiu' | 'saiu' | 'tempo' | 'ja-respondeu' }

/** Resultado público (ranking). */
export interface ResultadoQuiz {
  uid: string
  nome: string
  clube: string
  acertos: number
  total: number
  tempoMs: number
  motivo: 'concluiu' | 'saiu' | 'tempo'
  finalizadoEm: number
}

export type StatusParticipacao = 'inscrito' | 'chamado' | 'ganhador' | 'nao-acertou' | 'desclassificado'
export interface Participacao {
  uid: string
  sorteioId: string
  nome: string
  clube: string
  cidade: string
  pais: string
  instagram: string
  semInstagram: boolean
  checks: { seguiuRadio: boolean; seguiuCatau: boolean; curtiuComentou: boolean }
  comentarioConfirmado: boolean // marcado automaticamente pela API do Instagram
  codigo: string // segredo do QR code
  resposta: string // concurso de frase
  fotoUrl: string // concurso de foto
  fotoCaminho: string
  status: StatusParticipacao
  premioRetirado: boolean
  criadoEm: number
}

export interface Equipe {
  uid: string
  email: string
  nome: string
  papel: Papel
}

/** Link de convite para entrar na equipe do estúdio. */
export interface Convite {
  id: string // o próprio token do link
  papel: Papel
  criadoEm: number
  expiraEm: number
  maxUsos: number
  usos: number
  criadoPor: string
}

export const QUIZ_PADRAO: ConfigQuiz = { totalPerguntas: 5, segundosPorPergunta: 15, minimoAcertos: 4, classificados: 5, fechaEm: null }

export const TELAO_PADRAO: ConfigTelao = {
  modulos: { fotos: true, recados: true, mensagem: false, concurso: true, meta: true, qr: true, patrocinador: true },
  palco: 'rodizio',
  fotos: 'todas',
  mensagem: { titulo: '', texto: '' },
  recadoFixo: null,
  intervalo: 9,
}

export const CONFIG_PADRAO: ConfigApp = {
  aoVivo: { modo: 'off', youtubeId: '', audioUrl: '', proxima: '' },
  programa: { nome: 'Rádio Perfil Jovem', locutor: '' },
  meta: { ativa: false, conta: 'radio', alvo: 5000, titulo: 'Rumo aos 5 mil!', recompensa: 'Sorteio extra da Catau Camping' },
  instagram: { radio: 'radioperfiljovem', catau: 'cataucamping' },
  aviso: { ativo: false, texto: '', nivel: 'info', em: null },
  marcas: { seloPt: '', seloEs: '', trunfoPt: '', trunfoEs: '', logoGiraAoVivo: false },
  telao: TELAO_PADRAO,
}

/** Lista legível de "clube · cidade · país". */
export const origem = (r: Partial<Remetente>) => [r.clube, r.cidade, r.pais].filter(Boolean).join(' · ')
