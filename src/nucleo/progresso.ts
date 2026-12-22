import { D, Cartao, modDe, ordemAulas } from './dados'
import { Estado, dia } from './estado'

export const feita = (e: Estado, a: string) => !!e.aulas[a]?.feita
export const pctMod = (e: Estado, m: string) => { const as = D.modulos.find((x) => x.id === m)!.aulas; return as.filter((a) => feita(e, a)).length / as.length }
export const pctUn = (e: Estado, un: number) => { const as = D.modulos.filter((m) => m.un === un).flatMap((m) => m.aulas); return as.filter((a) => feita(e, a)).length / as.length }
export const pctTotal = (e: Estado) => ordemAulas.filter((a) => feita(e, a)).length / ordemAulas.length
export const modLiberado = (e: Estado, m: string) => e.perfil.livre || D.modulos.find((x) => x.id === m)!.pre.every((p) => pctMod(e, p) === 1)
export function liberada(e: Estado, a: string) { if (e.perfil.livre || feita(e, a)) return true; const m = modDe(a), i = m.aulas.indexOf(a); return modLiberado(e, m.id) && m.aulas.slice(0, i).every((x) => feita(e, x)) }
export const falta = (e: Estado, a: string) => { const m = modDe(a), pm = m.pre.find((p) => pctMod(e, p) < 1); if (pm) return D.modulos.find((x) => x.id === pm)!.aulas.find((x) => !feita(e, x))!; return m.aulas.find((x) => !feita(e, x))! }
export function proxima(e: Estado) {
  if (e.ultima && !feita(e, e.ultima) && liberada(e, e.ultima)) return e.ultima
  return ordemAulas.find((a) => !feita(e, a) && liberada(e, a))
}
/** Desempenho por assunto: últimas 25 tentativas, com peso maior para as recentes. */
export function desempenho(e: Estado) {
  const o: Record<string, { n: number; nota: number; erros: number }> = {}
  for (const t of Object.keys(D.topicos)) {
    const v = e.tentativas.filter((x) => x.t === t); if (!v.length) continue
    let s = 0, p = 0; v.slice(-25).forEach((x, i) => { const w = 1 + i / 10; s += x.nota * w; p += w }); o[t] = { n: v.length, nota: s / p, erros: v.filter((x) => x.nota < 1).length }
  }
  return o
}
export const fracos = (e: Estado) => Object.entries(desempenho(e)).filter(([, v]) => v.n >= 3 && v.nota < 0.7).sort((a, b) => a[1].nota - b[1].nota).map(([t]) => t)
/** Entram na revisão os cartões das aulas concluídas e os criados pelo estudante. */
export function cartoesAtivos(e: Estado): (Cartao & { aula?: string })[] { return [...ordemAulas.filter((a) => feita(e, a)).flatMap((a) => D.aulas[a].cartoes.map((c) => ({ ...c, aula: a }))), ...e.meus.map((c) => ({ ...c }))] }
export const vencidos = (e: Estado) => { const h = dia(); return cartoesAtivos(e).filter((c) => (e.cartoes[c.id]?.prox ?? h) <= h) }
export const situacaoQ = (e: Estado, id: string): 'validada' | 'elaborada' | 'pendente' => { const q = e.questoes[id], d = D.questoes.find((x) => x.id === id)!; return q?.validada ? 'validada' : q?.res?.trim() || d.obj || d.sim ? 'elaborada' : 'pendente' }
