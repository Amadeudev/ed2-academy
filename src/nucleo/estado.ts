import { useSyncExternalStore } from 'react'
import { SITE } from './site'
import { MATRICULA_EXEMPLO } from './matricula'

export interface Tentativa { ts: number; de: 'fixacao' | 'teste' | 'treino' | 'prova' | 'simulado'; ref: string; t: string; nota: number; enun?: string; resp?: string; certa?: string; auto?: 1 }
export interface EstadoAula { secao: string; vistas: string[]; feita?: number; nota?: number; ts: number }
export interface EstadoQuestao { fav?: 1; res?: string; validada?: { fonte: string; ts: number }; nota?: number; ts?: number }
export interface RevCartao { ef: number; int: number; rep: number; prox: string; ts: number }
export interface ItemSim { tipo: 'hist' | 'gerada'; ref: string; t: string; semente?: number; resp?: string; nota?: number }
export interface Simulado { id: string; ini: number; fim?: number; min: number; itens: ItemSim[]; atual: number; nome: string }
export interface Mensagem { de: 'aluno' | 'professor'; texto: string; ts: number; local?: any }
export interface Estado {
  v: 1
  perfil: { nome: string; metaMin: number; metaAulas: number; livre: boolean; matricula: string; tema: 'escuro' | 'claro' }
  aulas: Record<string, EstadoAula>; ultima?: string
  tempo: Record<string, number>
  tentativas: Tentativa[]
  questoes: Record<string, EstadoQuestao>
  favAulas: string[]
  notas: { id: string; ref: string; texto: string; ts: number }[]
  cartoes: Record<string, RevCartao>
  meus: { id: string; topico: string; f: string; v: string }[]
  simulados: Simulado[]; andamento?: Simulado
  conversa: Mensagem[]
}
export const inicial = (): Estado => ({ v: 1, perfil: { nome: '', metaMin: 40, metaAulas: 4, livre: false, matricula: MATRICULA_EXEMPLO, tema: 'escuro' }, aulas: {}, tempo: {}, tentativas: [], questoes: {}, favAulas: [], notas: [], cartoes: {}, meus: [], simulados: [], conversa: [] })
/** Confere e completa um estado vindo de arquivo, para um backup antigo ou incompleto não quebrar as telas. */
export function sanear(x: any): Estado {
  const b = inicial(); if (!x || typeof x !== 'object' || x.v !== 1) throw new Error('O arquivo não é um backup da ED2 Academy.')
  const r: any = { ...b }
  for (const k of Object.keys({ ...b, ultima: 1, andamento: 1 })) { const p = (b as any)[k], v = x[k]; if (v === undefined || v === null) continue; if (p !== undefined && (Array.isArray(p) !== Array.isArray(v) || typeof p !== typeof v)) continue; r[k] = v }
  r.perfil = { ...b.perfil, ...r.perfil }; return r
}

type Situacao = 'carregando' | 'salvo' | 'salvando' | 'navegador' | 'erro'
let estado = inicial(), rev = 0, situacao: Situacao = 'carregando', aviso = '', sujo = false, servidor = false, timer: any
const ouvintes = new Set<() => void>()
const avisa = () => ouvintes.forEach((f) => f())
const assina = (f: () => void) => { ouvintes.add(f); return () => { ouvintes.delete(f) } }
export const useEstado = () => useSyncExternalStore(assina, () => estado)
export const useSituacao = () => useSyncExternalStore(assina, () => situacao)
export const useAviso = () => useSyncExternalStore(assina, () => aviso)
export const agora = () => estado
let tAviso: any
export function avisar(t: string) { aviso = t; avisa(); clearTimeout(tAviso); tAviso = setTimeout(() => { aviso = ''; avisa() }, 4200) }

const CH = 'ed2-estado', canal = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('ed2') : null
const local = () => { try { localStorage.setItem(CH, JSON.stringify({ rev, estado, sujo })) } catch { /* sem espaço ou bloqueado: o servidor continua valendo */ } }
const leLocal = () => { try { return JSON.parse(localStorage.getItem(CH) ?? 'null') } catch { return null } }
const tema = () => { document.documentElement.dataset.tema = estado.perfil.tema; try { localStorage.setItem('ed2-tema', estado.perfil.tema) } catch { /* opcional */ } }

async function salvar() {
  if (!sujo) return
  if (SITE) { sujo = false; rev++; local(); situacao = 'navegador'; avisa(); canal?.postMessage(rev); return }
  if (!servidor) { local(); situacao = 'navegador'; avisa(); return }
  situacao = 'salvando'; avisa(); const enviado = estado
  try {
    const r = await fetch('/api/estado', { method: 'PUT', headers: { 'content-type': 'application/json', 'x-ed2': '1' }, body: JSON.stringify({ rev, estado: enviado }) })
    const j = await r.json()
    if (r.status === 409) { rev = j.rev; estado = sanear(j.estado); sujo = false; situacao = 'salvo'; local(); tema(); avisar('Seu progresso foi atualizado em outra aba. Carreguei a versão mais recente.'); return }
    if (!r.ok) throw new Error(j.erro)
    rev = j.rev; if (estado === enviado) sujo = false; else agenda(); situacao = 'salvo'; local(); avisa(); canal?.postMessage(rev)
  } catch { situacao = 'erro'; local(); avisa(); clearTimeout(timer); timer = setTimeout(salvar, 5000) }
}
const agenda = () => { clearTimeout(timer); timer = setTimeout(salvar, 500) }
export function mudar(f: (r: Estado) => void) { const r = structuredClone(estado); f(r); if (r.tentativas.length > 6000) r.tentativas = r.tentativas.slice(-6000); estado = r; sujo = true; local(); tema(); avisa(); agenda() }

export async function iniciar() {
  const l = leLocal()
  try {
    if (SITE) throw 0
    const r = await fetch('/api/estado', { cache: 'no-store' }); if (!r.ok || !r.headers.get('content-type')?.includes('json')) throw 0
    const j = await r.json(); servidor = true; rev = j.rev
    if (l?.sujo && l.rev === j.rev) { estado = sanear(l.estado); sujo = true; agenda() } else if (j.estado) estado = sanear(j.estado)
    situacao = 'salvo'
  } catch { servidor = false; if (l) { try { estado = sanear(l.estado); if (SITE) rev = l.rev } catch { /* começa do zero */ } } situacao = 'navegador' }
  local(); tema(); avisa()
  if (canal) canal.onmessage = async (m) => { if (SITE) { const x = leLocal(); if (!sujo && x && x.rev > rev) { rev = x.rev; estado = sanear(x.estado); tema(); avisa() } return } if (sujo || !servidor || m.data <= rev) return; try { const j = await (await fetch('/api/estado', { cache: 'no-store' })).json(); if (!sujo && j.estado) { rev = j.rev; estado = sanear(j.estado); local(); tema(); avisa() } } catch { /* tenta na próxima gravação */ } }
  window.addEventListener('pagehide', local)
}
export function restaurar(x: any) { const n = sanear(x); mudar((r) => { for (const k of Object.keys(r)) delete (r as any)[k]; Object.assign(r, n) }) }

/* ---- datas e tempo de estudo ---- */
export const dia = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const somaDias = (n: number, b = new Date()) => { const d = new Date(b); d.setDate(d.getDate() + n); return dia(d) }
let ultimoSinal = Date.now()
export function contarTempo() {
  const s = () => (ultimoSinal = Date.now()); ['pointerdown', 'pointermove', 'keydown', 'scroll', 'wheel', 'touchstart'].forEach((e) => window.addEventListener(e, s, { passive: true, capture: true }))
  setInterval(() => { if (document.visibilityState === 'visible' && Date.now() - ultimoSinal < 120000) mudar((r) => { r.tempo[dia()] = (r.tempo[dia()] ?? 0) + 20 }) }, 20000)
}
export function sequencia(e: Estado) {
  const ativo = (d: string) => (e.tempo[d] ?? 0) >= 60 || e.tentativas.some((t) => dia(new Date(t.ts)) === d)
  let n = 0, i = ativo(dia()) ? 0 : 1; while (ativo(somaDias(-i))) { n++; i++ } return n
}
export const minutos = (s: number) => (s < 60 ? (s ? 'menos de 1 min' : '0 min') : s < 3600 ? `${Math.floor(s / 60)} min` : `${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} min`)
export function registrar(t: Omit<Tentativa, 'ts'>) { mudar((r) => { r.tentativas.push({ ts: Date.now(), ...t }) }) }

/* ---- revisão espaçada (SM-2 simplificado) ---- */
export function avaliarCartao(id: string, q: 0 | 1 | 2 | 3) {
  mudar((r) => {
    const c = r.cartoes[id] ?? { ef: 2.5, int: 0, rep: 0, prox: dia(), ts: 0 }
    if (q === 0) { c.rep = 0; c.int = 0 } else { c.int = c.rep === 0 ? (q === 3 ? 3 : 1) : c.rep === 1 ? (q === 1 ? 2 : q === 2 ? 4 : 6) : Math.max(c.int + 1, Math.round(c.int * (q === 1 ? 1.2 : c.ef * (q === 3 ? 1.2 : 1)))); c.rep++ }
    c.ef = Math.min(3, Math.max(1.3, c.ef + [-0.2, -0.1, 0, 0.1][q])); c.prox = somaDias(c.int); c.ts = Date.now(); r.cartoes[id] = c
  })
}
