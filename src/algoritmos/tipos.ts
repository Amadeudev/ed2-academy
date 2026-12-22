export type Chave = number | string
/** Estado visual de um elemento. As mesmas cores valem em toda a plataforma. */
export type Cor = 'base' | 'comp' | 'troca' | 'ok' | 'foco' | 'fraco'
export type Cores = Record<string | number, Cor>

export interface VizVetor {
  t: 'vetor'
  v: (Chave | null)[]
  cor: Cores
  pont?: Record<string, number>
  aux?: { nome: string; v: (Chave | null)[]; cor?: Cores; inicio?: number }[]
  /** Quando definido, desenha também a árvore com os `heap` primeiros elementos. */
  heap?: number
  baldes?: { nome: string; itens: Chave[] }[]
}
export interface VizHash {
  t: 'hash'
  tab: (Chave | null)[]
  rem: number[]
  cor: Cores
  listas?: Chave[][]
  prox?: (number | null)[]
  conta?: string
  base?: number
}
export interface NoViz { k: Chave; c?: 'V' | 'P'; fb?: number; m?: Cor; e?: NoViz | null; d?: NoViz | null }
export interface VizArvore { t: 'arvore'; raiz: NoViz | null; rn?: boolean; fb?: boolean }
export interface NoB { ks: Chave[]; f: NoB[]; m?: Cor }
export interface VizArvoreB { t: 'arvoreB'; raiz: NoB | null }
export interface Tabela { cab: string[]; lin: string[][]; dest?: number[] }
export interface VizGrafo {
  t: 'grafo'
  vs: string[]
  as: Aresta[]
  dir: boolean
  corV: Cores
  corA: Cores
  sub?: Record<string, string>
  rotA?: Record<number, string>
  res?: { u: string; v: string; p: number }[]
  corR?: Cores
  tab?: Tabela
  filas?: { nome: string; itens: string[] }[]
  camadas?: boolean
}
export interface VizMatriz { t: 'matriz'; vs: string[]; D: (number | null)[][]; P: (string | null)[][]; k?: number; cel?: [number, number]; via?: [number, number][] }
export type Viz = VizVetor | VizHash | VizArvore | VizArvoreB | VizGrafo | VizMatriz

export interface Passo { txt: string; l?: number; viz: Viz; marco?: string; res?: any }
export type Params = Record<string, string>
export interface Campo {
  id: string
  rot: string
  tipo: 'texto' | 'opcao' | 'grafo' | 'ops'
  padrao: string
  ajuda?: string
  opcoes?: [string, string][]
}
export interface Simulador {
  id: string
  nome: string
  grupo: 'Ordenação' | 'Hashing' | 'Árvores' | 'Grafos'
  topico: string
  resumo: string
  custo: string
  campos: Campo[]
  pseudo: string[]
  gerar: (p: Params) => Passo[]
}
export interface Aresta { u: string; v: string; p: number }

export class EntradaInvalida extends Error {}
const erro = (m: string): never => { throw new EntradaInvalida(m) }

export function chave(s: string): Chave {
  const t = s.trim()
  return /^-?\d+([.,]\d+)?$/.test(t) ? Number(t.replace(',', '.')) : t.toUpperCase()
}
export const cmp = (a: Chave, b: Chave) =>
  typeof a === 'number' && typeof b === 'number' ? a - b : String(a) < String(b) ? -1 : String(a) > String(b) ? 1 : 0

export function lerLista(s: string, max = 24): Chave[] {
  const v = s.replace(/[[\]{}]/g, ' ').split(/[\s,;]+/).filter(Boolean).map(chave)
  if (!v.length) erro('Digite pelo menos um valor, separado por vírgula.')
  if (v.length > max) erro(`Use no máximo ${max} valores para a visualização continuar legível.`)
  if (new Set(v.map((x) => typeof x)).size > 1) erro('Use só números ou só letras, sem misturar.')
  return v
}
export function lerNumeros(s: string, max = 24): number[] {
  const v = lerLista(s, max)
  if (v.some((x) => typeof x !== 'number')) erro('Este algoritmo aceita apenas números.')
  return v as number[]
}
export function lerInt(s: string, nome: string, min: number, max: number): number {
  const n = Number(s)
  if (!Number.isInteger(n) || n < min || n > max) erro(`${nome} deve ser um número inteiro de ${min} a ${max}.`)
  return n
}
/** "+10 +20 -5" → sequência de inserções e remoções. */
export function lerOps(s: string, max = 40): { op: '+' | '-'; k: Chave }[] {
  const t = s.replace(/([+-])\s+/g, '$1').split(/[\s,;]+/).filter(Boolean)
  if (t.length > max) erro(`Use no máximo ${max} operações.`)
  return t.map((x) => (x[0] === '-' ? { op: '-', k: chave(x.slice(1)) } : { op: '+', k: chave(x.replace(/^\+/, '')) }))
}
export interface Grafo { vs: string[]; as: Aresta[] }
/** Uma aresta por linha: "A B 4". Um vértice sozinho na linha fica isolado. */
export function lerGrafo(s: string, comPeso = true): Grafo {
  const vs = new Set<string>(), as: Aresta[] = []
  for (const l of s.split(/[\n;]+/).map((x) => x.trim()).filter(Boolean)) {
    const t = l.replace(/->|→|—|–|=|:|,/g, ' ').replace(/([A-Za-z0-9])-(?=[A-Za-z0-9])/g, '$1 ').split(/\s+/)
    if (t.length === 1) { vs.add(t[0]); continue }
    const p = t[2] === undefined ? 1 : Number(t[2])
    if (Number.isNaN(p)) erro(`Não entendi a linha "${l}". Use: vértice vértice peso.`)
    vs.add(t[0]); vs.add(t[1])
    as.push({ u: t[0], v: t[1], p: comPeso ? p : 1 })
  }
  if (!vs.size) erro('Descreva pelo menos uma aresta.')
  if (vs.size > 16) erro('Use no máximo 16 vértices.')
  const ord = [...vs].sort((a, b) => cmp(chave(a), chave(b)))
  return { vs: ord, as }
}
export const falha = erro
