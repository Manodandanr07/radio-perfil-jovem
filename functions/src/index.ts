// Funções que rodam no servidor (Google Cloud, região São Paulo).
// Tudo que não pode ficar no celular do usuário fica aqui: sorteio, papéis da equipe,
// tokens do Instagram, contagem de votos e filtro de palavrões.
import { randomInt } from 'node:crypto'
import { initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { FieldValue, getFirestore } from 'firebase-admin/firestore'
import { setGlobalOptions } from 'firebase-functions/v2'
import { HttpsError, onCall, type CallableRequest } from 'firebase-functions/v2/https'
import { onDocumentCreated } from 'firebase-functions/v2/firestore'
import { onSchedule } from 'firebase-functions/v2/scheduler'
import { defineString } from 'firebase-functions/params'
import { logger } from 'firebase-functions'

initializeApp()
setGlobalOptions({ region: 'southamerica-east1', maxInstances: 10 })
const db = getFirestore()

// E-mail do primeiro administrador (definido no deploy). Ele pode dar acesso aos outros.
const ADMIN_INICIAL = defineString('ADMIN_INICIAL', { description: 'E-mail do primeiro administrador do estúdio' })

type Papel = 'admin' | 'moderador' | 'locutor'
const PAPEIS: Papel[] = ['admin', 'moderador', 'locutor']
const papelDe = (req: CallableRequest) => (req.auth?.token.papel as Papel | undefined) ?? null

function exigir(req: CallableRequest, aceitos: Papel[]) {
  const p = papelDe(req)
  if (!req.auth || !p || !aceitos.includes(p)) throw new HttpsError('permission-denied', 'Sem permissão.')
  return p
}

// ---------------------------------------------------------------- Equipe
export const definirPapel = onCall<{ email: string; papel: Papel | null }>({ enforceAppCheck: false }, async (req) => {
  const email = String(req.data?.email ?? '').trim().toLowerCase()
  const novo = req.data?.papel ?? null
  const ehAdmin = papelDe(req) === 'admin'
  // O primeiro admin (e-mail definido no deploy) consegue se promover sozinho no primeiro login.
  const ehPrimeiro = !!ADMIN_INICIAL.value() && req.auth?.token.email?.toLowerCase() === ADMIN_INICIAL.value().toLowerCase()
  if (!req.auth || (!ehAdmin && !ehPrimeiro)) throw new HttpsError('permission-denied', 'Só administradores definem a equipe.')
  if (novo !== null && !PAPEIS.includes(novo)) throw new HttpsError('invalid-argument', 'Papel inválido.')
  const user = await getAuth().getUserByEmail(email).catch(() => null)
  if (!user) throw new HttpsError('not-found', 'Não existe conta com esse e-mail. Crie a conta em Authentication primeiro.')
  await getAuth().setCustomUserClaims(user.uid, novo ? { papel: novo } : {})
  if (!novo) await getAuth().revokeRefreshTokens(user.uid)
  await db.collection('privado').doc('auditoria').collection('eventos').add({
    acao: 'definirPapel', alvo: email, papel: novo, por: req.auth.token.email ?? req.auth.uid, em: FieldValue.serverTimestamp(),
  })
  return { ok: true }
})

// ---------------------------------------------------------------- Concurso cultural
/** Escolhe um participante apto ao acaso, no servidor (ninguém consegue "escolher" pelo app). */
export const chamarCandidato = onCall<{ sorteioId: string }>(async (req) => {
  exigir(req, PAPEIS)
  const sid = String(req.data?.sorteioId ?? '')
  const sorteioRef = db.collection('sorteios').doc(sid)
  return db.runTransaction(async (tx) => {
    const sorteio = await tx.get(sorteioRef)
    if (!sorteio.exists || sorteio.get('status') !== 'aberto') throw new HttpsError('failed-precondition', 'O concurso não está aberto.')
    const col = sorteioRef.collection('participacoes')
    const jaChamado = await tx.get(col.where('status', '==', 'chamado').limit(1))
    if (!jaChamado.empty) throw new HttpsError('failed-precondition', 'Já existe um candidato chamado. Registre o resultado dele primeiro.')
    const aptos = await tx.get(col.where('status', '==', 'inscrito').limit(10000))
    if (aptos.empty) return null
    const escolhido = aptos.docs[randomInt(aptos.size)]
    tx.update(escolhido.ref, { status: 'chamado' })
    tx.create(sorteioRef.collection('log').doc(), {
      acao: 'chamar', uid: escolhido.id, entre: aptos.size, por: req.auth!.token.email ?? req.auth!.uid, em: FieldValue.serverTimestamp(),
    })
    const d = escolhido.data()
    return { ...d, status: 'chamado', criadoEm: d.criadoEm?.toMillis?.() ?? null }
  })
})

// ---------------------------------------------------------------- Votos ("Também quero")
export const contarVoto = onDocumentCreated('pedidos/{pid}/votos/{uid}', async (ev) => {
  await db.collection('pedidos').doc(ev.params.pid).update({ votos: FieldValue.increment(1) }).catch((e) => logger.warn('voto sem pedido', e))
})

// ---------------------------------------------------------------- Filtro de recados
// Lista curta de exemplo — complete com as palavras que a equipe quiser barrar.
const PROIBIDAS = ['porra', 'caralho', 'merda', 'puta', 'fdp', 'buceta', 'viado', 'arrombado', 'cuzao', 'cuzão', 'pqp', 'idiota', 'otario', 'otário', 'mierda', 'puto', 'pendejo', 'boludo']
const TELEFONE = /(\+?\d[\d\s().-]{8,}\d)/
const normalizar = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export const filtrarRecado = onDocumentCreated('recados/{id}', async (ev) => {
  const d = ev.data?.data()
  if (!d) return
  const t = normalizar(`${d.texto} ${d.nome}`)
  const palavrao = PROIBIDAS.some((p) => new RegExp(`\\b${normalizar(p)}\\b`).test(t))
  if (palavrao || TELEFONE.test(d.texto)) await ev.data!.ref.update({ status: 'suspeito' })
})

// ---------------------------------------------------------------- Instagram
const GRAPH = 'https://graph.instagram.com'
type Conta = 'radio' | 'catau'

async function ig<T>(caminho: string, token: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(caminho.startsWith('http') ? caminho : `${GRAPH}/${caminho}`)
  if (!caminho.startsWith('http')) {
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v))
    url.searchParams.set('access_token', token)
  }
  const r = await fetch(url)
  const j = await r.json() as T & { error?: { message: string } }
  if (!r.ok || j.error) throw new Error(j.error?.message ?? `HTTP ${r.status}`)
  return j
}

/** Recebe o token do estúdio, confere se funciona e guarda num lugar que o app não consegue ler. */
export const salvarTokenInstagram = onCall<{ conta: Conta; token: string }>(async (req) => {
  exigir(req, ['admin'])
  const conta = req.data?.conta
  const token = String(req.data?.token ?? '').trim()
  if (conta !== 'radio' && conta !== 'catau') throw new HttpsError('invalid-argument', 'Conta inválida.')
  let eu: { user_id: string; username: string }
  try { eu = await ig('me', token, { fields: 'user_id,username' }) } catch (e) {
    throw new HttpsError('invalid-argument', `O Instagram recusou o token: ${(e as Error).message}`)
  }
  await db.collection('privado').doc(`instagram_${conta}`).set({ token, userId: eu.user_id, usuario: eu.username, salvoEm: FieldValue.serverTimestamp() })
  return { usuario: eu.username }
})

interface Midia { id: string; permalink: string; media_url?: string; thumbnail_url?: string; caption?: string }

async function sincronizarConta(conta: Conta) {
  const ref = db.collection('privado').doc(`instagram_${conta}`)
  const snap = await ref.get()
  if (!snap.exists) return { dados: null, comentaram: new Set<string>() }
  let token = snap.get('token') as string

  // Tokens de longa duração vencem em 60 dias: renova quando tiver mais de 20 dias.
  const salvoEm = snap.get('salvoEm')?.toMillis?.() ?? 0
  if (Date.now() - salvoEm > 20 * 86400_000) {
    try {
      const r = await ig<{ access_token: string }>('refresh_access_token', token, { grant_type: 'ig_refresh_token' })
      token = r.access_token
      await ref.update({ token, salvoEm: FieldValue.serverTimestamp() })
    } catch (e) { logger.error(`Falha ao renovar token ${conta}`, e) }
  }

  const perfil = await ig<{ username: string; followers_count: number }>('me', token, { fields: 'username,followers_count' })
  const midias = await ig<{ data: Midia[] }>('me/media', token, { fields: 'id,permalink,media_url,thumbnail_url,caption', limit: '1' })
  const ultimo = midias.data[0] ?? null

  // Quem comentou no último post (até 1.000 comentários).
  const comentaram = new Set<string>()
  if (ultimo) {
    let pagina: { data: { username?: string }[]; paging?: { next?: string } } | null =
      await ig(`${ultimo.id}/comments`, token, { fields: 'username', limit: '100' })
    for (let i = 0; pagina && i < 10; i++) {
      pagina.data.forEach((c) => c.username && comentaram.add(c.username.toLowerCase()))
      pagina = pagina.paging?.next ? await ig(pagina.paging.next, token) : null
    }
  }
  return {
    dados: {
      usuario: perfil.username,
      seguidores: perfil.followers_count,
      ultimoPost: ultimo ? { id: ultimo.id, link: ultimo.permalink, imagem: ultimo.thumbnail_url ?? ultimo.media_url ?? '', legenda: (ultimo.caption ?? '').slice(0, 200) } : null,
    },
    comentaram,
  }
}

/** A cada 10 minutos: seguidores (meta coletiva), último post e confirmação automática de comentários. */
export const sincronizarInstagram = onSchedule({ schedule: 'every 10 minutes', timeZone: 'America/Sao_Paulo' }, async () => {
  const [radio, catau] = await Promise.all([
    sincronizarConta('radio').catch((e) => { logger.error('radio', e); return null }),
    sincronizarConta('catau').catch((e) => { logger.error('catau', e); return null }),
  ])
  await db.collection('config').doc('instagram').set({
    radio: radio?.dados ?? null, catau: catau?.dados ?? null, atualizadoEm: FieldValue.serverTimestamp(),
  }, { merge: true })

  // Marca "comentário confirmado" nas inscrições dos concursos abertos.
  const comentaram = radio?.comentaram
  if (!comentaram?.size) return
  const abertos = await db.collection('sorteios').where('status', '==', 'aberto').get()
  for (const s of abertos.docs) {
    const pend = await s.ref.collection('participacoes').where('comentarioConfirmado', '==', false).get()
    const lote = db.batch()
    let n = 0
    pend.docs.forEach((p) => {
      const u = String(p.get('instagram') ?? '').toLowerCase()
      if (u && comentaram.has(u) && n < 450) { lote.update(p.ref, { comentarioConfirmado: true }); n++ }
    })
    if (n) await lote.commit()
  }
})
