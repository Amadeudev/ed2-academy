// Tutor local: funciona sem IA. Monta a resposta com as aulas da plataforma, os slides e os geradores de exercícios.
import { D, modDoTopico } from './dados'
import { criarBusca, docsAulas } from '../../servidor/busca.mjs'
import { SITE } from './site'
import type { Estado } from './estado'
import { temGerador } from './geradores'
import { desempenho, feita, fracos, pctTotal, proxima } from './progresso'

const PAL: [string, RegExp][] = [
  ['RE', /recorr|mestre|recursao de custo/], ['HS', /heap|fila de prioridade/], ['OL', /counting|contagem|radix|bucket|balde|ordenacao linear/], ['OR', /quick|merge|insertion|insercao direta|ordenacao por|selection|shell|bubble|pivo|particao|estavel|estabilidade|ordenar|ordenacao(?! topol)/],
  ['PM', /pesquisa binaria|busca binaria|sequencial/], ['HA', /hash|colisao|colisoes|espalhamento|fator de carga|encadeamento|sondagem|tentativa (linear|quadr)/], ['RN', /rubro|vermelho.?preto|red.?black|altura preta/], ['AB', /arvores? b\b|b-?tree|split|grau minimo/], ['AV', /\bavl\b|balanceamento|rotac|rotacion/],
  ['OT', /topolog/], ['CC', /component|fortemente|transposto|cfc/], ['PR', /\bprim\b/], ['KR', /kruskal|conjuntos? disjunto/], ['MST', /geradora|\bagm\b|\bmst\b/], ['DJ', /dijkstra|relaxa/], ['BE', /bellman|ciclo negativo|peso negativo/], ['FW', /floyd|warshall|fecho/], ['FX', /fluxo|ford|edmonds|residual|corte minimo/], ['BF', /\bbfs\b|largura/], ['DF', /\bdfs\b|profundidade|aresta de retorno/], ['GR', /grafo|vertice|aresta|adjacenc|hamilton|euler/],
  ['AC', /complexidade|assintot|notacao|\bbig.?o\b|omega|theta|teta|custo|melhor caso|pior caso|laco/], ['FU', /logarit|somat|potencia|recurs|arvore binaria|pre.?requisito/],
]
const lim = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
export const topicoDe = (s: string) => PAL.find(([, r]) => r.test(lim(s)))?.[0]
export interface RespostaLocal { tipo: 'aula' | 'exercicio' | 'dificuldades' | 'proxima' | 'resolver' | 'nada'; t?: string; aula?: string; sec?: string; semente?: number; slides?: { aula: number; pag: number; pdf: string; titulo: string }[] }

let buscar: ReturnType<typeof criarBusca> | undefined
export async function responderLocal(pergunta: string, anteriores: string[], e: Estado): Promise<RespostaLocal> {
  const p = lim(pergunta), t = topicoDe(pergunta) ?? [...anteriores].reverse().map(topicoDe).find(Boolean)
  if (/dificuldade|dificil para mim|estou errando|meus erros|onde erro|fraco|pontos? a melhorar/.test(p)) return { tipo: 'dificuldades' }
  if (/(qual|que|o que).*(proxim|estudar|aula)|recomend|por onde (come|segu)/.test(p) && !topicoDe(pergunta)) return { tipo: 'proxima' }
  if (/exercicio|praticar|treinar|treino|pergunta para mim|me teste|questao nova|outra questao|mais um/.test(p) && t && temGerador(t)) return { tipo: 'exercicio', t, semente: Math.floor(Math.random() * 2 ** 31) }
  if (/resolv|resolu|passo a passo|como faco|nao consigo fazer|ajuda (com|nesta|nessa)/.test(p) && t) return { tipo: 'resolver', t }
  let achados: any[] = [], slides: NonNullable<RespostaLocal['slides']> = []
  try {
    const q = topicoDe(pergunta) ? pergunta : `${pergunta} ${t ? D.topicos[t] : ''}`
    if (SITE) achados = (buscar ??= criarBusca(docsAulas(D.aulas)))(q, 14, 'aula')
    else {
    const r = await fetch(`/api/materiais?q=${encodeURIComponent(q)}`)
    if (r.ok) { const j = await r.json(); achados = j.aulas; slides = j.slides.map(({ aula, pag, pdf, titulo }: any) => ({ aula, pag, pdf, titulo })) }
    }
  } catch { /* sem servidor: usa só a aula do assunto */ }
  const m = t && modDoTopico(t), por: Record<string, { s: number; sec: string }> = {}
  for (const x of achados) { if (m && D.aulas[x.id]?.mod !== m.id) continue; const o = (por[x.id] ??= { s: 0, sec: x.sec }); o.s += x.nota }
  const [aula, melhor] = Object.entries(por).sort((x, y) => y[1].s - x[1].s)[0] ?? [m ? m.aulas[0] : undefined, undefined]
  const pedida = /exemplo/.test(p) ? 'exemplo' : /codigo|implement|pseudo/.test(p) ? 'codigo' : /formal|defini|formula|propriedade|caso|regra|quando us|diferen/.test(p) ? 'formal' : /resum/.test(p) ? 'resumo' : /^o que e\b|\bideia\b|intui/.test(p) ? 'intuicao' : ''
  const sec = pedida || (melhor?.sec === 'resumo' ? 'formal' : melhor?.sec) || 'intuicao'
  return aula ? { tipo: 'aula', aula, sec, slides, t: D.aulas[aula].topico } : { tipo: 'nada', slides }
}
/** Resumo do progresso enviado à IA, para ela adaptar a explicação. */
export function perfilTexto(e: Estado) {
  const d = desempenho(e), px = proxima(e), er = e.tentativas.filter((t) => t.nota < 1 && t.enun).slice(-6)
  return [`Concluiu ${Math.round(pctTotal(e) * 100)}% das aulas.`, `Aulas concluídas: ${Object.keys(D.aulas).filter((a) => feita(e, a)).map((a) => D.aulas[a].titulo).join('; ') || 'nenhuma'}.`, px ? `Aula atual ou próxima: ${D.aulas[px].titulo}.` : '', `Acerto por assunto: ${Object.entries(d).map(([t, v]) => `${D.topicos[t]} ${Math.round(v.nota * 100)}% (${v.n})`).join('; ') || 'sem dados'}.`, fracos(e).length ? `Dificuldades: ${fracos(e).map((t) => D.topicos[t]).join(', ')}.` : '', er.length ? `Erros recentes:\n${er.map((t) => `- ${t.enun!.slice(0, 160)} | respondeu: ${(t.resp ?? '').slice(0, 60)} | certo: ${(t.certa ?? '').slice(0, 60)}`).join('\n')}` : ''].filter(Boolean).join('\n')
}
