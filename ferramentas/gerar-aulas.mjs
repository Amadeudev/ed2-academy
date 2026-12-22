// Lê conteudo/ e grava public/dados/aulas.json, usado pelo site e pelo Professor IA.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { marked } from 'marked'

const raiz = new URL('..', import.meta.url)
const ler = (p) => readFileSync(new URL(p, raiz), 'utf8')
const trilha = JSON.parse(ler('conteudo/trilha.json'))
const MOD = { '01': 'pre', '02': 'analise', '03': 'assintotica', '04': 'recorrencias', '05': 'ordenacao', '06': 'heapsort', '07': 'linear', '08': 'hashing', '09': 'avl', '10': 'rn', '11': 'arvb', '12': 'grafos' }
const PDF = { 1: 'aula1_Introducao', 2: 'aula2_AnaliseComplexidade', 3: 'aula3_AnaliseComplexidade_cont (1)', 4: 'aula4_Recorrencia (1)', 5: 'aula5_Ordenacao (1)', 6: 'aula6_Ordenacao_cont (1)', 7: 'aula7_HeapSort (1)', 8: 'aula8_OrdenacaoLinear', 9: 'aula9_PesquisaMemoriaPrimaria', 10: 'aula10_Hashing', 11: 'aula11_ArvoresAVL (1)', 12: 'aula12_ArvoresRubroNegra (1)', 13: 'aula13_ArvoresRubroNegra_cont (1)', 14: 'aula14_ArvoresB (1)', 15: 'aula15_Grafos_Introducao', 16: 'aula16_Grafos_BFS (1)', 17: 'aula17_Grafos_DFS_Ord_Topologica (1)', 18: 'aula18_Grafos_ComponentesConectados (1)', 19: 'aula19_Grafos_Agm_PRIM (1)', 20: 'aula20_Grafos_Agm_Kruskal (1)', 21: 'aula21_CaminhoMinimo_Dijkstra_BelmanFord (1)', 22: 'aula22_Floyd_Warshall (1)', 23: 'aula23_FluxoMaximo (1)' }
const NOMES = { objetivos: 'O que você vai aprender', intuicao: 'A ideia', formal: 'Explicação formal', visual: 'Veja acontecer', exemplo: 'Exemplo resolvido', codigo: 'Código', fixacao: 'Exercícios de fixação', resumo: 'Resumo', teste: 'Teste de compreensão' }
const ORDEM = Object.keys(NOMES)

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const PAL = /\b(int|for|while|if|else|return|void|struct|char|para|cada|enquanto|se|senão|até|de|devolva|repita|faça|sizeof)\b/g
export function pintar(codigo, lang) {
  return codigo.split('\n').map((l) => {
    const i = l.indexOf('//'), a = i < 0 ? l : l.slice(0, i), c = i < 0 ? '' : l.slice(i)
    let h = esc(a)
    if (lang === 'c') h = h.replace(PAL, '<b>$1</b>')
    return h + (c ? `<i>${esc(c)}</i>` : '')
  }).join('\n')
}
/** x^2 e x^(a+b) viram expoente; log_2 vira índice. Não mexe dentro de código. */
export function matematica(html) {
  const f = (t) => {
    let r = '', i = 0
    while (i < t.length) {
      if (t[i] === '^' && i + 1 < t.length) {
        if (t[i + 1] === '(') { let n = 1, j = i + 2; while (j < t.length && n) { if (t[j] === '(') n++; else if (t[j] === ')') n--; j++ } r += `<sup>${f(t.slice(i + 2, j - 1))}</sup>`; i = j; continue }
        const m = /^\^([A-Za-z0-9.ε*]+)/.exec(t.slice(i)); if (m) { r += `<sup>${m[1]}</sup>`; i += m[0].length; continue }
      }
      if (t[i] === '_') { const m = /^_([A-Za-z0-9]{1,3})(?![A-Za-z0-9_])/.exec(t.slice(i)) ?? /^_(\d+)/.exec(t.slice(i)); if (m && /[A-Za-z]/.test(t[i - 1] ?? '')) { r += `<sub>${m[1]}</sub>`; i += m[0].length; continue } }
      r += t[i++]
    }
    return r
  }
  let cod = 0
  return html.split(/(<[^>]+>)/).map((p) => { if (p[0] === '<') { if (/^<(code|pre)/.test(p)) cod++; if (/^<\/(code|pre)/.test(p)) cod--; return p } return cod ? p : f(p) }).join('')
}
const R = new marked.Renderer()
R.code = ({ text, lang }) => `<pre class="cod">${pintar(text, lang)}</pre>\n`
R.table = function (t) { const c = (x, tag) => `<${tag}>${this.parser.parseInline(x.tokens)}</${tag}>`; return `<div class="tabela"><table><thead><tr>${t.header.map((x) => c(x, 'th')).join('')}</tr></thead><tbody>${t.rows.map((l) => `<tr>${l.map((x) => c(x, 'td')).join('')}</tr>`).join('')}</tbody></table></div>` }
export const html = (md) => matematica(marked.parse(md.trim(), { renderer: R, gfm: true }))
export const linha = (md) => matematica(marked.parseInline(md.trim(), { renderer: R }))

const AVISO = { slide: 'Atenção ao slide', complementar: 'Conhecimento complementar', aprofundamento: 'Aprofundamento', prova: 'Como aparece nas provas' }
function pedacos(md, topico) {
  const out = []
  for (const p of md.split(/^(\{\{.+?\}\}|:::\w+\n[\s\S]+?\n:::)$/m)) {
    if (!p.trim()) continue
    let m
    if ((m = /^\{\{sim (\w+)\s*(.*)\}\}$/s.exec(p))) out.push({ b: 'sim', alg: m[1], p: Object.fromEntries((m[2] || '').split(/\|(?=\w+=)/).filter(Boolean).map((x) => [x.slice(0, x.indexOf('=')), x.slice(x.indexOf('=') + 1)])) })
    else if ((m = /^\{\{gen (\w+)\}\}$/.exec(p))) out.push({ b: 'gen', t: m[1] })
    else if ((m = /^:::(\w+)\n([\s\S]+)\n:::$/.exec(p))) out.push({ b: 'aviso', tipo: m[1], titulo: AVISO[m[1]], html: html(m[2]) })
    else out.push(topico ? null : { b: 'html', html: html(p) })
  }
  return out.filter(Boolean)
}
function perguntas(md, topico, onde) {
  const out = [], ls = md.split('\n'); let q = null, cod = null
  const fecha = () => {
    if (!q) return
    if (q.ops.length) { if (q.ops.filter((o) => o.c).length !== 1) throw new Error(`${onde}: "${q.e}" precisa de uma resposta certa`); out.push({ b: 'q', q: { topico, enun: linha(q.e), tipo: 'op', ops: q.ops.map((o) => linha(o.t)), certa: q.ops.findIndex((o) => o.c), exp: linha(q.x), ...(q.d ? { dica: linha(q.d) } : {}), ...(q.cod ? { codigo: q.cod } : {}) } }) }
    else { if (!q.r) throw new Error(`${onde}: "${q.e}" sem resposta`); out.push({ b: 'q', q: { topico, enun: linha(q.e), tipo: 'txt', aceitas: q.r.split(' | ').map((x) => x.trim()), exp: linha(q.x), ...(q.d ? { dica: linha(q.d) } : {}), ...(q.cod ? { codigo: q.cod } : {}) } }) }
    if (!q.x) throw new Error(`${onde}: "${q.e}" sem explicação`)
    q = null
  }
  for (const l of ls) {
    if (cod !== null) { if (l.startsWith('```')) { q.cod = cod.join('\n'); cod = null } else cod.push(l); continue }
    let m
    if (l.startsWith('? ')) { fecha(); q = { e: l.slice(2), ops: [], x: '' } }
    else if (l.startsWith('```')) cod = []
    else if ((m = /^\{\{gen (\w+)\}\}$/.exec(l))) { fecha(); out.push({ b: 'gen', t: m[1] }) }
    else if (l.startsWith('* ')) q.ops.push({ t: l.slice(2), c: 1 })
    else if (l.startsWith('- ')) q.ops.push({ t: l.slice(2), c: 0 })
    else if (l.startsWith('= ')) q.r = l.slice(2)
    else if (l.startsWith('~ ')) q.d = l.slice(2)
    else if (l.startsWith('> ')) q.x = l.slice(2)
    else if (l.trim()) throw new Error(`${onde}: linha não reconhecida "${l}"`)
  }
  fecha(); return out
}

const aulas = {}, porMod = {}
for (const arq of readdirSync(new URL('conteudo/aulas/', raiz)).sort()) {
  for (const bruto of ler(`conteudo/aulas/${arq}`).split(/^=== /m).slice(1)) {
    const [cab, ...resto] = bruto.split('\n'); let corpo = resto.join('\n')
    const [id, titulo, min, fonte, provas] = cab.split('|').map((x) => x.trim())
    let mod = MOD[arq.slice(0, 2)]; const a = /^@(\w+)\n/.exec(corpo); if (a) { mod = a[1]; corpo = corpo.slice(a[0].length) }
    const M = trilha.modulos.find((m) => m.id === mod); if (!M) throw new Error(`Módulo ${mod} não existe`)
    const topico = M.t[M.t.length > 1 && id === 'hash-ideia' ? 0 : mod === 'hashing' ? 1 : 0]
    const secoes = [], texto = {}; let cartoes = []
    for (const s of corpo.split(/^## /m).slice(1)) {
      const nl = s.indexOf('\n'), [chave, tag] = s.slice(0, nl).trim().split(' '), md = s.slice(nl + 1)
      texto[chave] = md
      if (chave === 'cartoes') { cartoes = md.trim().split('\n').map((l, i) => { const [f, v] = l.split(' :: '); if (!v) throw new Error(`${id}: cartão sem verso`); return { id: `${id}-${i}`, topico, f: linha(f), v: linha(v) } }); continue }
      if (!NOMES[chave]) throw new Error(`${id}: seção ${chave}`)
      secoes.push({ id: chave, nome: NOMES[chave], ...(chave === 'formal' ? { origem: tag || 'professor' } : {}), blocos: chave === 'fixacao' || chave === 'teste' ? perguntas(md, topico, id) : pedacos(md) })
    }
    if (secoes.map((s) => s.id).join() !== ORDEM.join()) throw new Error(`${id}: seções fora do padrão: ${secoes.map((s) => s.id)}`)
    const fontes = fonte.split(',').map((x) => x.trim()).map((x) => { if (x.startsWith('outros/')) return { nome: 'Fundamentos matemáticos', pdf: 'fundamentos_matematicos (1).pdf', ini: 1, fim: 2 }; const [n, r] = x.split(':'), [i, f] = r.split('-'); return { nome: `Aula ${n}`, aula: +n, pdf: `${PDF[n]}.pdf`, ini: +i, fim: +(f ?? i) } })
    aulas[id] = { id, mod, titulo, min: +min, topico, fontes, provas: (provas || '').split(',').map((x) => x.trim()).filter(Boolean), secoes, cartoes, busca: { intuicao: texto.intuicao, formal: texto.formal, exemplo: texto.exemplo, resumo: texto.resumo } };
    (porMod[mod] ??= []).push(id)
  }
}
const modulos = trilha.modulos.map((m) => { if (!porMod[m.id]) throw new Error(`Módulo ${m.id} sem aulas`); return { ...m, aulas: porMod[m.id] } })

// Enunciados das questões: Markdown → HTML, uma vez só.
const Q = JSON.parse(ler('public/dados/questoes.json')); const ids = new Set(Q.questoes.map((q) => q.id))
for (const a of Object.values(aulas)) for (const p of a.provas) if (!ids.has(p)) throw new Error(`${a.id}: questão ${p} não existe`)
for (const q of Q.questoes) { q.html = html(q.st.replace(/ {2}\n/g, '  \n')); if (q.fig) q.figHtml = html(q.fig); if (q.obj) q.obj.expHtml = linha(q.obj.exp) }
writeFileSync(new URL('public/dados/questoes.json', raiz), JSON.stringify(Q))
writeFileSync(new URL('public/dados/aulas.json', raiz), JSON.stringify({ unidades: trilha.unidades, modulos, aulas }))
const n = Object.values(aulas); console.log(`${n.length} aulas, ${modulos.length} módulos, ${n.flatMap((a) => a.secoes.flatMap((s) => s.blocos)).filter((b) => b.b === 'q').length} exercícios fixos, ${n.flatMap((a) => a.cartoes).length} cartões, ${n.reduce((s, a) => s + a.min, 0)} min`)
