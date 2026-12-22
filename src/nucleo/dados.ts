import type { Params } from '../algoritmos/tipos'
import type { Exercicio } from './exercicio'
export type Bloco =
  | { b: 'html'; html: string }
  | { b: 'sim'; alg: string; p: Params }
  | { b: 'gen'; t: string }
  | { b: 'aviso'; tipo: string; titulo: string; html: string }
  | { b: 'q'; q: Exercicio }
export interface Secao { id: string; nome: string; origem?: string; blocos: Bloco[] }
export interface Cartao { id: string; topico: string; f: string; v: string }
export interface Aula { id: string; mod: string; titulo: string; min: number; topico: string; fontes: { nome: string; pdf: string; ini: number; fim: number }[]; provas: string[]; secoes: Secao[]; cartoes: Cartao[]; busca: Record<string, string> }
export interface Modulo { id: string; un: number; nome: string; t: string[]; pre: string[]; aulas: string[] }
export interface Questao {
  id: string; un: number; prova: string; sem: string; n: string; t: string[]; r: string[]; o: string[]
  st: string; html: string; fig?: string | null; figHtml?: string; pg: number[]; pdf: string; val: string; rel: string; ocr: boolean; notas: string[]; niv: 1 | 2 | 3
  sim?: { rot: string; alg: string; p: Params }[]
  obj?: { tipo: 'vf' | 'mc' | 'mm'; gab: string; exp: string; expHtml: string }
  duvida?: string; aluno?: 1
}
export interface Dados {
  unidades: { id: number; nome: string; tema: string }[]; modulos: Modulo[]; aulas: Record<string, Aula>
  topicos: Record<string, string>; raciocinios: Record<string, string>; operacoes: Record<string, string>; questoes: Questao[]
}
export let D: Dados
export let QPorId: Record<string, Questao> = {}
export let ordemAulas: string[] = []
export async function carregar() {
  const j = async (f: string) => { const r = await fetch(f); if (!r.ok) throw new Error(`Não consegui ler ${f}`); return r.json() }
  const [a, q] = await Promise.all([j('./dados/aulas.json'), j('./dados/questoes.json')])
  D = { ...a, ...q, topicos: { ...q.topicos, FU: 'Pré-requisitos', MST: 'Árvore geradora mínima' } }
  QPorId = Object.fromEntries(D.questoes.map((x) => [x.id, x]))
  ordemAulas = D.modulos.flatMap((m) => m.aulas)
}
export const modDe = (aula: string) => D.modulos.find((m) => m.id === D.aulas[aula].mod)!
export const modDoTopico = (t: string) => D.modulos.find((m) => m.t.includes(t))
export const NIVEL = { 1: 'Básica', 2: 'Intermediária', 3: 'Avançada' } as const
export const pdf = (arq: string, pag?: number) => `/pdf/${arq.split('/').map(encodeURIComponent).join('/')}${pag ? `#page=${pag}` : ''}`
export const topicosEstudo = () => Object.keys(D.topicos).filter((t) => t !== 'NC')
