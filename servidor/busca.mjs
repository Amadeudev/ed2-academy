// Busca por palavras nas aulas e nos slides. Usada pelo servidor local e, no site publicado, pelo navegador.
const VAZIAS = new Set('a o as os um uma de da do das dos e em no na nos nas para por com que como qual quais quando se eu me meu minha isso esse essa este esta ser é são foi tem ter mais menos muito sobre entre ou não sim ao à explique explica explicar entender entendi ajuda ajudar quero preciso pode você funciona fazer faz diferença porque sem seu sua'.split(' '))
export const limpar = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
const VZ = new Set([...VAZIAS].map(limpar))
export const termos = (s) => [...new Set(limpar(s).split(' ').filter((t) => t.length > 1 && !VZ.has(t)).map((t) => t.replace(/(oes|ao)$/, 'a').replace(/s$/, '')))]

/** Uma entrada por parte de cada aula. */
export const docsAulas = (aulas) => Object.values(aulas).flatMap((a) => Object.entries(a.busca).map(([sec, texto]) => ({ tipo: 'aula', id: a.id, sec, titulo: a.titulo, texto })))
export function criarBusca(docs) {
  for (const d of docs) { d.t = termos(d.titulo); d.f = {}; for (const x of limpar(d.texto).split(' ')) { const k = x.replace(/(oes|ao)$/, 'a').replace(/s$/, ''); d.f[k] = (d.f[k] ?? 0) + 1 } d.n = Object.keys(d.f).length }
  const df = {}; for (const d of docs) for (const k of Object.keys(d.f)) df[k] = (df[k] ?? 0) + 1
  return (consulta, quantos = 6, tipo) => {
    const q = termos(consulta); if (!q.length) return []
    return docs.filter((d) => !tipo || d.tipo === tipo).map((d) => { let s = 0; for (const t of q) { const idf = Math.log(1 + docs.length / (1 + (df[t] ?? 0))); if (d.f[t]) s += idf * (d.f[t] / (d.f[t] + 1.5)); if (d.t.includes(t)) s += idf * 2 } return { d, s: s * (d.tipo === 'aula' ? 1.15 : 1) } })
      .filter((x) => x.s > 1).sort((a, b) => b.s - a.s).slice(0, quantos).map(({ d, s }) => ({ tipo: d.tipo, id: d.id, sec: d.sec, aula: d.aula, pag: d.pag, pdf: d.pdf, titulo: d.titulo, texto: d.texto.slice(0, 1800), nota: Math.round(s * 100) / 100 }))
  }
}
