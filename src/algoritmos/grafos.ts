import { Aresta, Campo, Cor, Cores, Grafo, Params, Passo, Simulador, Tabela, VizGrafo, chave, cmp, falha, lerGrafo } from './tipos'

const cG = (padrao: string, ajuda: string): Campo => ({ id: 'g', rot: 'Arestas', tipo: 'grafo', padrao, ajuda })
const cOri = (padrao: string, rot = 'Origem'): Campo => ({ id: 's', rot, tipo: 'texto', padrao, ajuda: 'Nome de um vértice.' })
const cDir = (padrao: string): Campo => ({ id: 'dir', rot: 'Tipo de grafo', tipo: 'opcao', padrao, opcoes: [['n', 'Não direcionado'], ['s', 'Direcionado']] })
const INF = '∞', fmt = (x: number) => (x === Infinity ? INF : String(x))
const ord = (a: string, b: string) => cmp(chave(a), chave(b))

type Viz = { v: string; p: number; i: number }
export function adj({ vs, as }: Grafo, dir: boolean): Record<string, Viz[]> {
  const o: Record<string, Viz[]> = {}; vs.forEach((v) => (o[v] = []))
  as.forEach((a, i) => { o[a.u].push({ v: a.v, p: a.p, i }); if (!dir && a.u !== a.v) o[a.v].push({ v: a.u, p: a.p, i }) })
  vs.forEach((v) => o[v].sort((a, b) => ord(a.v, b.v))); return o
}
function origem(p: Params, g: Grafo, id = 's', nome = 'A origem'): string {
  const s = (p[id] ?? '').trim(), v = g.vs.find((x) => x === s) ?? g.vs.find((x) => x.toUpperCase() === s.toUpperCase())
  return v ?? falha(`${nome} "${s}" não existe no grafo. Vértices: ${g.vs.join(', ')}.`) ?? ''
}
class Fita {
  ps: Passo[] = []; corV: Cores = {}; corA: Cores = {}
  constructor(public g: Grafo, public dir: boolean, public base: Partial<VizGrafo> = {}) {}
  p(txt: string, l: number, ex: Partial<VizGrafo> = {}, marco?: string, tmpV: Cores = {}, tmpA: Cores = {}) {
    this.ps.push({ txt, l, marco, viz: { t: 'grafo', vs: this.g.vs, as: this.g.as, dir: this.dir, ...this.base, ...ex, corV: { ...this.corV, ...tmpV }, corA: { ...this.corA, ...tmpA } } })
  }
  fim(res: any) { this.ps[this.ps.length - 1].res = res; return this.ps }
}
const G_BFS = 'A B\nA C\nB D\nB E\nC F\nE F\nF G'

const bfs: Simulador = {
  id: 'bfs', nome: 'BFS (busca em largura)', grupo: 'Grafos', topico: 'BF',
  resumo: 'Visita por camadas: primeiro quem está a 1 aresta, depois a 2, e assim por diante.', custo: 'O(V + E)',
  campos: [cG(G_BFS, 'Uma aresta por linha: A B'), cOri('A'), cDir('n')],
  pseudo: ['pinte todos de branco; d = ∞', 'origem: cinza, d = 0, entra na fila', 'enquanto a fila não estiver vazia', '  u = primeiro da fila', '  para cada vizinho v branco de u', '    v fica cinza; d[v] = d[u] + 1; pai[v] = u; entra na fila', '  u fica preto'],
  gerar(p) {
    const g = lerGrafo(p.g, false), dir = p.dir === 's', s = origem(p, g), A = adj(g, dir), f = new Fita(g, dir)
    const d: Record<string, number> = {}, pi: Record<string, string> = {}, q: string[] = [], ordem: string[] = []
    g.vs.forEach((v) => (d[v] = Infinity))
    const ex = (): Partial<VizGrafo> => ({ sub: Object.fromEntries(g.vs.map((v) => [v, fmt(d[v])])), filas: [{ nome: 'Fila', itens: [...q] }, { nome: 'Ordem de visita', itens: [...ordem] }], tab: { cab: ['', ...g.vs], lin: [['d', ...g.vs.map((v) => fmt(d[v]))], ['pai', ...g.vs.map((v) => pi[v] ?? '–')]] } })
    f.p('Todos os vértices começam brancos (não descobertos), com distância infinita.', 0, ex(), 'Início')
    d[s] = 0; q.push(s); f.corV[s] = 'comp'; f.p(`A origem ${s} tem distância 0 e entra na fila.`, 1, ex())
    while (q.length) {
      const u = q.shift()!; ordem.push(u)
      f.p(`Tiro ${u} da frente da fila e examino os vizinhos: ${A[u].map((x) => x.v).join(', ') || 'nenhum'}.`, 3, ex(), `Visita ${u}`, { [u]: 'foco' })
      for (const { v, i } of A[u]) {
        if (d[v] === Infinity) { d[v] = d[u] + 1; pi[v] = u; q.push(v); f.corV[v] = 'comp'; f.corA[i] = 'ok'; f.p(`${v} ainda é branco: d[${v}] = d[${u}] + 1 = ${d[v]}, pai = ${u}. Entra no fim da fila.`, 5, ex(), undefined, { [u]: 'foco', [v]: 'troca' }) }
        else f.p(`${v} já foi descoberto: ignoro.`, 4, ex(), undefined, { [u]: 'foco' }, { [i]: f.corA[i] ?? 'comp' })
      }
      f.corV[u] = 'ok'; f.p(`Todos os vizinhos de ${u} foram vistos: ${u} fica preto.`, 6, ex())
    }
    const fora = g.vs.filter((v) => d[v] === Infinity)
    f.p(`Ordem de visita: ${ordem.join(', ')}. ${fora.length ? `Inalcançáveis a partir de ${s}: ${fora.join(', ')}.` : 'Todos foram alcançados.'} As arestas verdes formam a árvore de busca em largura.`, 6, ex(), 'Fim')
    return f.fim({ ordem, d, pi })
  },
}

export function classificaDfs(g: Grafo, dir: boolean, inicio?: string) {
  const A = adj(g, dir), d: Record<string, number> = {}, t: Record<string, number> = {}, pos: string[] = [], ordem: string[] = [], cl: Record<number, string> = {}; let c = 0
  const vis = (u: string, via = -1) => {
    d[u] = ++c; ordem.push(u)
    for (const { v, i } of A[u]) {
      if (!dir && i === via) continue
      if (!d[v]) { cl[i] ??= 'árvore'; vis(v, i) } else if (!t[v]) cl[i] ??= 'retorno'; else if (dir) cl[i] ??= d[u] < d[v] ? 'avanço' : 'cruzamento'
    }
    t[u] = ++c; pos.push(u)
  }
  const l = inicio ? [inicio, ...g.vs.filter((x) => x !== inicio)] : g.vs
  l.forEach((v) => d[v] || vis(v)); return { d, t, pos, ordem, cl }
}

const dfs: Simulador = {
  id: 'dfs', nome: 'DFS (busca em profundidade)', grupo: 'Grafos', topico: 'DF',
  resumo: 'Vai o mais fundo possível e só volta quando não há mais para onde ir.', custo: 'O(V + E)',
  campos: [cG('u v\nu x\nv y\nw y\nw z\nx v\ny x\nz z', 'Uma aresta por linha: A B'), cOri('u', 'Começar em'), cDir('s')],
  pseudo: ['para cada vértice u ainda branco: visita(u)', 'visita(u): tempo++; d[u] = tempo; u fica cinza', '  para cada vizinho v de u', '    se v é branco: pai[v] = u; visita(v)', '    senão, classifique a aresta pela cor de v', '  u fica preto; tempo++; f[u] = tempo'],
  gerar(p) {
    const g = lerGrafo(p.g, false), dir = p.dir !== 'n', s = origem(p, g), A = adj(g, dir), f = new Fita(g, dir)
    const d: Record<string, number> = {}, t: Record<string, number> = {}, rot: Record<number, string> = {}, pilha: string[] = [], ordem: string[] = [], cl: Record<number, string> = {}; let c = 0
    const ex = (): Partial<VizGrafo> => ({ sub: Object.fromEntries(g.vs.map((v) => [v, d[v] ? `${d[v]}/${t[v] ?? ''}` : ''])), rotA: { ...rot }, filas: [{ nome: 'Pilha de chamadas', itens: [...pilha] }, { nome: 'Ordem de descoberta', itens: [...ordem] }] })
    f.p('Todos brancos. Cada vértice recebe dois tempos: descoberta / término. Vizinhos são examinados em ordem alfabética.', 0, ex(), 'Início')
    const L: Record<string, string> = { árvore: 'A', retorno: 'R', avanço: 'V', cruzamento: 'C' }
    const vis = (u: string, via = -1) => {
      d[u] = ++c; pilha.push(u); ordem.push(u); f.corV[u] = 'comp'; f.p(`Descubro ${u} no tempo ${c}.`, 1, ex(), `Descobre ${u}`, { [u]: 'foco' })
      for (const { v, i } of A[u]) {
        if (!dir && i === via) continue
        if (!d[v]) { cl[i] ??= 'árvore'; f.corA[i] = 'ok'; f.p(`${v} é branco: aresta de árvore. Desço para ${v}.`, 3, ex(), undefined, { [u]: 'foco' }, { [i]: 'troca' }); vis(v, i) }
        else if (!cl[i]) {
          const k = !t[v] ? 'retorno' : d[u] < d[v] ? 'avanço' : 'cruzamento'; cl[i] = k; rot[i] = L[k]; f.corA[i] = k === 'retorno' ? 'foco' : 'fraco'
          f.p(k === 'retorno' ? `${v} está cinza (ainda aberto): aresta de retorno. Existe um ciclo.` : `${v} já está preto e foi descoberto ${k === 'avanço' ? 'depois' : 'antes'} de ${u}: aresta de ${k}.`, 4, ex(), undefined, { [u]: 'foco' })
        }
      }
      t[u] = ++c; pilha.pop(); f.corV[u] = 'ok'; f.p(`Sem mais vizinhos: encerro ${u} no tempo ${c}.`, 5, ex())
    }
    for (const v of [s, ...g.vs.filter((x) => x !== s)]) if (!d[v]) { if (v !== s) f.p(`Ainda há vértice branco: recomeço em ${v}.`, 0, ex()); vis(v) }
    const ciclo = Object.values(cl).includes('retorno')
    f.p(`Ordem de descoberta: ${ordem.join(', ')}. ${ciclo ? 'Há aresta de retorno (R): o grafo tem ciclo.' : 'Não há aresta de retorno: o grafo é acíclico.'} Rótulos: R retorno, V avanço, C cruzamento; verdes são as de árvore.`, 0, ex(), 'Fim')
    return f.fim({ ordem, d, t, cl, ciclo })
  },
}

const topo: Simulador = {
  id: 'topo', nome: 'Ordenação topológica', grupo: 'Grafos', topico: 'OT',
  resumo: 'Enfileira tarefas respeitando as dependências, usando os términos da DFS.', custo: 'O(V + E)',
  campos: [cG('cueca calça\ncueca sapato\ncalça sapato\ncalça cinto\nmeia sapato\ncamisa cinto\ncamisa gravata\ngravata paletó\ncinto paletó', 'Uma dependência por linha: "A B" significa A antes de B.')],
  pseudo: ['chame a DFS em todos os vértices', 'quando um vértice termina, coloque-o no início da lista', 'a lista final é a ordenação topológica'],
  gerar(p) {
    const g = lerGrafo(p.g, false), A = adj(g, true), f = new Fita(g, true, { camadas: true }), d: Record<string, number> = {}, t: Record<string, number> = {}, L: string[] = []; let c = 0
    const ex = (): Partial<VizGrafo> => ({ sub: Object.fromEntries(g.vs.map((v) => [v, d[v] ? `${d[v]}/${t[v] ?? ''}` : ''])), filas: [{ nome: 'Lista', itens: [...L] }] })
    f.p('Só existe ordenação topológica em grafo direcionado sem ciclos.', 0, ex(), 'Início')
    let ciclo = ''
    const vis = (u: string) => {
      d[u] = ++c; f.corV[u] = 'comp'; f.p(`Descubro ${u} (tempo ${c}).`, 0, ex(), undefined, { [u]: 'foco' })
      for (const { v, i } of A[u]) { if (ciclo) return; if (d[v] && !t[v]) { ciclo = `${u} → ${v}`; f.corA[i] = 'foco'; return } if (!d[v]) { f.corA[i] = 'ok'; vis(v) } }
      if (ciclo) return
      t[u] = ++c; L.unshift(u); f.corV[u] = 'ok'; f.p(`Encerro ${u} (tempo ${c}) e coloco ${u} no início da lista.`, 1, ex(), `Encerra ${u}`)
    }
    for (const v of g.vs) if (!d[v] && !ciclo) vis(v)
    if (ciclo) { f.p(`A aresta ${ciclo} volta para um vértice ainda aberto: há um ciclo. Não existe ordenação topológica.`, 0, ex(), 'Ciclo'); return f.fim(null) }
    f.p(`Ordenação topológica: ${L.join(', ')}. Pode haver outras respostas corretas: o que importa é toda aresta apontar para a frente.`, 2, ex(), 'Fim')
    return f.fim(L)
  },
}

const scc: Simulador = {
  id: 'scc', nome: 'Componentes fortemente conectados', grupo: 'Grafos', topico: 'CC',
  resumo: 'Duas DFS: uma no grafo e outra no grafo com as setas invertidas.', custo: 'O(V + E)',
  campos: [cG('a b\nb c\nb e\nb f\nc d\nc g\nd c\nd h\ne a\ne f\nf g\ng f\ng h\nh h', 'Uma aresta por linha: A B'), cOri('c', 'Começar em')],
  pseudo: ['DFS em G: anote o tempo de término de cada vértice', 'monte Gᵀ, invertendo todas as arestas', 'DFS em Gᵀ, começando sempre pelo maior término', 'cada árvore da segunda DFS é um componente'],
  gerar(p) {
    const g = lerGrafo(p.g, false), s = origem(p, g), { t, d, pos } = classificaDfs(g, true, s), f = new Fita(g, true)
    const sub = Object.fromEntries(g.vs.map((v) => [v, `${d[v]}/${t[v]}`])), or = [...pos].reverse()
    f.p('Quero os grupos em que todo vértice alcança todos os outros do grupo.', 0, {}, 'Início')
    g.vs.slice().sort((a, b) => t[a] - t[b]).forEach((v) => { f.corV[v] = 'ok'; f.p(`Primeira DFS: ${v} termina no tempo ${t[v]}.`, 0, { sub: Object.fromEntries(g.vs.filter((x) => t[x] <= t[v]).map((x) => [x, sub[x]])) }) })
    f.corV = {}
    const gt: Grafo = { vs: g.vs, as: g.as.map((a) => ({ ...a, u: a.v, v: a.u })) }, AT = adj(gt, true), h = new Fita(gt, true, { sub })
    h.ps = f.ps
    h.p(`Inverto todas as setas. Ordem de partida, do maior término para o menor: ${or.join(', ')}.`, 1, { filas: [{ nome: 'Ordem', itens: or }] }, 'Grafo transposto')
    const vis = new Set<string>(), comp: string[][] = [], cs: Cor[] = ['ok', 'comp', 'foco', 'troca']
    const ex = () => ({ filas: [{ nome: 'Ordem', itens: or.filter((x) => !vis.has(x)) }, ...comp.map((x, i) => ({ nome: `Componente ${i + 1}`, itens: [...x] }))] })
    for (const r of or) if (!vis.has(r)) {
      const c: string[] = []; comp.push(c); const cor = cs[(comp.length - 1) % 4]
      const go = (u: string) => { vis.add(u); c.push(u); h.corV[u] = cor; for (const { v, i } of AT[u]) if (!vis.has(v)) { h.corA[i] = cor; go(v) } }
      go(r); h.p(`Parto de ${r}, o maior término que sobrou. Alcanço ${c.join(', ')}: este é o componente ${comp.length}.`, 2, ex(), `Componente ${comp.length}`)
    }
    h.p(`${comp.length} componente(s) fortemente conectado(s): ${comp.map((x) => `{${[...x].sort(ord).join(', ')}}`).join(' ')}.`, 3, ex(), 'Fim')
    return h.fim(comp)
  },
}

const G_MST = 'a b 4\na h 8\nb c 8\nb h 11\nc d 7\nc f 4\nc i 2\nd e 9\nd f 14\ne f 10\nf g 2\ng h 1\ng i 6\nh i 7'
const prim: Simulador = {
  id: 'prim', nome: 'Prim', grupo: 'Grafos', topico: 'PR',
  resumo: 'Faz uma única árvore crescer, sempre pela aresta mais leve que sai dela.', custo: 'O(E log V) com heap binário',
  campos: [cG(G_MST, 'Uma aresta por linha: A B peso'), cOri('a', 'Começar em')],
  pseudo: ['chave[v] = ∞ para todos; chave[raiz] = 0', 'enquanto houver vértice fora da árvore', '  u = vértice de fora com a menor chave; entra na árvore', '  para cada vizinho v de u que está fora', '    se peso(u,v) < chave[v]: chave[v] = peso; pai[v] = u'],
  gerar(p) {
    const g = lerGrafo(p.g), s = origem(p, g), A = adj(g, false), f = new Fita(g, false), K: Record<string, number> = {}, pi: Record<string, string> = {}, ar: Record<string, number> = {}, Q = new Set(g.vs); let tot = 0; const esc: string[] = []
    g.vs.forEach((v) => (K[v] = Infinity)); K[s] = 0
    const ex = (m?: string): Partial<VizGrafo> => ({ tab: { cab: ['', ...g.vs], lin: [['chave', ...g.vs.map((v) => fmt(K[v]))], ['pai', ...g.vs.map((v) => pi[v] ?? '–')]], dest: m ? [g.vs.indexOf(m) + 1] : [] }, filas: [{ nome: 'Arestas escolhidas', itens: [...esc] }, { nome: 'Custo', itens: [String(tot)] }] })
    f.p(`chave[v] é o peso da aresta mais leve que liga v à árvore. Só a raiz ${s} começa com 0.`, 0, ex(s), 'Início')
    while (Q.size) {
      const u = [...Q].reduce((a, b) => (K[b] < K[a] ? b : a)); if (K[u] === Infinity) { f.p(`Os vértices ${[...Q].join(', ')} não podem ser alcançados: o grafo é desconexo e não tem árvore geradora.`, 1, ex(), 'Desconexo'); return f.fim(null) }
      Q.delete(u); f.corV[u] = 'ok'; if (pi[u]) { tot += K[u]; esc.push(`${pi[u]}-${u} (${K[u]})`); f.corA[ar[u]] = 'ok' }
      f.p(pi[u] ? `Menor chave de fora: ${u}, com ${K[u]}. A aresta ${pi[u]}-${u} entra na árvore. Custo até aqui: ${tot}.` : `${u} entra na árvore como raiz.`, 2, ex(u), `Entra ${u}`, { [u]: 'troca' }, pi[u] ? { [ar[u]]: 'troca' } : {})
      for (const { v, p: w, i } of A[u]) if (Q.has(v)) {
        const m = w < K[v]; if (m) { f.p(`Aresta ${u}-${v} pesa ${w}, menos que a chave atual de ${v} (${fmt(K[v])}): chave[${v}] = ${w}, pai = ${u}.`, 4, (K[v] = w, pi[v] = u, ar[v] = i, ex(v)), undefined, { [u]: 'foco', [v]: 'comp' }, { [i]: 'comp' }) }
        else f.p(`Aresta ${u}-${v} pesa ${w}, e ${v} já tem chave ${K[v]}: não melhora.`, 3, ex(), undefined, { [u]: 'foco', [v]: 'comp' }, { [i]: 'comp' })
      }
    }
    f.p(`Árvore geradora mínima com custo ${tot}: ${esc.join(', ')}.`, 1, ex(), 'Fim'); return f.fim({ tot, esc })
  },
}

const kruskal: Simulador = {
  id: 'kruskal', nome: 'Kruskal', grupo: 'Grafos', topico: 'KR',
  resumo: 'Percorre as arestas da mais leve para a mais pesada e aceita as que não fecham ciclo.', custo: 'O(E log E)',
  campos: [cG(G_MST, 'Uma aresta por linha: A B peso')],
  pseudo: ['cada vértice é um conjunto; ordene as arestas por peso', 'para cada aresta (u, v), da mais leve em diante', '  se u e v estão em conjuntos diferentes', '    aceite a aresta e una os conjuntos', '  senão, rejeite: fecharia um ciclo'],
  gerar(p) {
    const g = lerGrafo(p.g), f = new Fita(g, false), r: Record<string, string> = {}; g.vs.forEach((v) => (r[v] = v))
    const L = g.as.map((a, i) => ({ ...a, i })).sort((a, b) => a.p - b.p), esc: string[] = []; let tot = 0
    const cj = () => { const o: Record<string, string[]> = {}; g.vs.forEach((v) => (o[r[v]] ??= []).push(v)); return Object.values(o).map((x) => `{${x.join(',')}}`) }
    const ex = (): Partial<VizGrafo> => ({ filas: [{ nome: 'Conjuntos', itens: cj() }, { nome: 'Arestas aceitas', itens: [...esc] }, { nome: 'Custo', itens: [String(tot)] }] })
    f.p(`Arestas em ordem de peso: ${L.map((a) => `${a.u}-${a.v} (${a.p})`).join(', ')}.`, 0, ex(), 'Início')
    for (const a of L) {
      if (esc.length === g.vs.length - 1) break
      if (r[a.u] !== r[a.v]) { const x = r[a.v], y = r[a.u]; g.vs.forEach((v) => { if (r[v] === x) r[v] = y }); esc.push(`${a.u}-${a.v} (${a.p})`); tot += a.p; f.corA[a.i] = 'ok'; f.corV[a.u] = f.corV[a.v] = 'ok'; f.p(`${a.u}-${a.v} (${a.p}): os vértices estão em conjuntos diferentes. Aceito e uno os conjuntos. Custo: ${tot}.`, 3, ex(), `Aceita ${a.u}-${a.v}`, {}, { [a.i]: 'troca' }) }
      else { f.corA[a.i] = 'fraco'; f.p(`${a.u}-${a.v} (${a.p}): ${a.u} e ${a.v} já estão no mesmo conjunto. Rejeito, porque fecharia um ciclo.`, 4, ex(), `Rejeita ${a.u}-${a.v}`, {}, { [a.i]: 'foco' }) }
    }
    if (esc.length < g.vs.length - 1) { f.p('As arestas acabaram e ainda há mais de um conjunto: o grafo é desconexo.', 1, ex(), 'Desconexo'); return f.fim(null) }
    f.p(`Já são ${esc.length} arestas para ${g.vs.length} vértices: a árvore está completa, com custo ${tot}.`, 1, ex(), 'Fim'); return f.fim({ tot, esc })
  },
}

const cam = (pi: Record<string, string>, s: string, v: string) => { const c = [v]; while (c[0] !== s && pi[c[0]] && c.length < 40) c.unshift(pi[c[0]]); return c }
const dijkstra: Simulador = {
  id: 'dijkstra', nome: 'Dijkstra', grupo: 'Grafos', topico: 'DJ',
  resumo: 'Fecha sempre o vértice mais próximo da origem e relaxa as arestas que saem dele.', custo: 'O(V²) com vetor; O(E log V) com heap',
  campos: [cG('s t 10\ns y 5\nt x 1\nt y 2\ny t 3\ny x 9\ny z 2\nx z 4\nz x 6\nz s 7', 'Uma aresta por linha: A B peso (sem pesos negativos)'), cOri('s'), cDir('s')],
  pseudo: ['d[v] = ∞ para todos; d[origem] = 0', 'enquanto houver vértice aberto', '  u = aberto com menor d; feche u', '  para cada aresta (u, v): relaxe', '    se d[u] + peso < d[v]: d[v] = d[u] + peso; pai[v] = u'],
  gerar(p) {
    const g = lerGrafo(p.g), dir = p.dir !== 'n', s = origem(p, g); if (g.as.some((a) => a.p < 0)) falha('Dijkstra não aceita pesos negativos. Use o Bellman-Ford.')
    const A = adj(g, dir), f = new Fita(g, dir), d: Record<string, number> = {}, pi: Record<string, string> = {}, ar: Record<string, number> = {}, Q = new Set(g.vs), ordem: string[] = []
    g.vs.forEach((v) => (d[v] = Infinity)); d[s] = 0
    const hist: string[][] = []
    const lin = () => g.vs.map((v) => fmt(d[v]) + (pi[v] ? ` (${pi[v]})` : ''))
    const ex = (m?: string): Partial<VizGrafo> => ({ sub: Object.fromEntries(g.vs.map((v) => [v, fmt(d[v])])), tab: { cab: ['fechado', ...g.vs], lin: [...hist, ['agora', ...lin()]], dest: m ? [g.vs.indexOf(m) + 1] : [] } })
    f.p(`d[${s}] = 0 e ∞ para os outros. Entre parênteses, na tabela, fica o pai.`, 0, ex(s), 'Início')
    while (Q.size) {
      const u = [...Q].reduce((a, b) => (d[b] < d[a] ? b : a)); if (d[u] === Infinity) { f.p(`Os que sobraram (${[...Q].join(', ')}) não são alcançáveis a partir de ${s}.`, 1, ex()); break }
      Q.delete(u); ordem.push(u); f.corV[u] = 'ok'; if (ar[u] !== undefined) f.corA[ar[u]] = 'ok'
      f.p(`Menor distância entre os abertos: ${u}, com ${d[u]}. Fecho ${u}: esse valor não muda mais.`, 2, ex(u), `Fecha ${u}`, { [u]: 'troca' })
      for (const { v, p: w, i } of A[u]) if (Q.has(v)) {
        const n = d[u] + w, m = n < d[v], a = d[v]; if (m) { d[v] = n; pi[v] = u; ar[v] = i }
        f.p(`Relaxo ${u}→${v}: ${d[u]} + ${w} = ${n}. ${m ? `É menor que ${fmt(a)}: atualizo d[${v}] e o pai.` : `Não melhora d[${v}] = ${a}.`}`, m ? 4 : 3, ex(v), undefined, { [u]: 'foco', [v]: 'comp' }, { [i]: m ? 'troca' : 'comp' })
      }
      hist.push([u, ...lin()])
    }
    f.p(`Distâncias a partir de ${s}: ${g.vs.map((v) => `${v} = ${fmt(d[v])}${d[v] < Infinity && v !== s ? ` (${cam(pi, s, v).join('→')})` : ''}`).join('; ')}.`, 1, { ...ex(), tab: { cab: ['fechado', ...g.vs], lin: hist } }, 'Fim')
    return f.fim({ d, pi, ordem })
  },
}

const bellman: Simulador = {
  id: 'bellman', nome: 'Bellman-Ford', grupo: 'Grafos', topico: 'BE',
  resumo: 'Relaxa todas as arestas V−1 vezes. Aceita pesos negativos e detecta ciclo negativo.', custo: 'O(V · E)',
  campos: [cG('s t 6\ns y 7\nt x 5\nt y 8\nt z -4\ny x -3\ny z 9\nx t -2\nz s 2\nz x 7', 'Uma aresta por linha: A B peso. A ordem das linhas é a ordem de relaxamento.'), cOri('s')],
  pseudo: ['d[v] = ∞ para todos; d[origem] = 0', 'repita V−1 vezes', '  para cada aresta (u, v): relaxe', 'para cada aresta (u, v)', '  se d[u] + peso < d[v]: há ciclo negativo', 'devolva as distâncias'],
  gerar(p) {
    const g = lerGrafo(p.g), s = origem(p, g), f = new Fita(g, true), d: Record<string, number> = {}, pi: Record<string, string> = {}, ar: Record<string, number> = {}
    g.vs.forEach((v) => (d[v] = Infinity)); d[s] = 0; const hist: string[][] = [['0', ...g.vs.map((v) => fmt(d[v]))]]
    const ex = (m?: string): Partial<VizGrafo> => ({ sub: Object.fromEntries(g.vs.map((v) => [v, fmt(d[v])])), tab: { cab: ['volta', ...g.vs], lin: [...hist, ['agora', ...g.vs.map((v) => fmt(d[v]))]], dest: m ? [g.vs.indexOf(m) + 1] : [] } })
    const arv = () => { f.corA = {}; Object.values(ar).forEach((i) => (f.corA[i] = 'ok')) }
    f.p(`São ${g.vs.length} vértices: no máximo ${g.vs.length - 1} voltas sobre as ${g.as.length} arestas.`, 0, ex(s), 'Início')
    for (let k = 1; k < g.vs.length; k++) {
      let mudou = false
      g.as.forEach((a, i) => {
        const n = d[a.u] + a.p, m = n < d[a.v], ant = d[a.v]; if (m) { d[a.v] = n; pi[a.v] = a.u; ar[a.v] = i; mudou = true; arv() }
        f.p(d[a.u] === Infinity ? `Volta ${k}, ${a.u}→${a.v}: ${a.u} ainda não foi alcançado. Nada a fazer.` : `Volta ${k}, ${a.u}→${a.v}: ${n - a.p} + (${a.p}) = ${n}. ${m ? `Melhora d[${a.v}], que era ${fmt(ant)}.` : `Não melhora d[${a.v}] = ${ant}.`}`, 2, ex(a.v), undefined, { [a.u]: 'foco', [a.v]: m ? 'troca' : 'comp' }, { [i]: m ? 'troca' : 'comp' })
      })
      hist.push([String(k), ...g.vs.map((v) => fmt(d[v]))])
      f.p(`Fim da volta ${k}.${mudou ? '' : ' Nada mudou: as próximas voltas também não mudariam nada.'}`, 1, ex(), `Volta ${k}`); if (!mudou) break
    }
    const neg = g.as.find((a) => d[a.u] + a.p < d[a.v])
    f.p(neg ? `Verificação: ${neg.u}→${neg.v} ainda melhora depois de V−1 voltas. Existe um ciclo de peso negativo alcançável, então não há caminho mínimo.` : `Verificação: nenhuma aresta melhora. Não há ciclo negativo. Distâncias: ${g.vs.map((v) => `${v} = ${fmt(d[v])}`).join('; ')}.`, neg ? 4 : 5, { ...ex(), tab: { cab: ['volta', ...g.vs], lin: hist } }, 'Fim')
    return f.fim(neg ? null : { d, pi })
  },
}

const floyd: Simulador = {
  id: 'floyd', nome: 'Floyd-Warshall', grupo: 'Grafos', topico: 'FW',
  resumo: 'Libera um vértice intermediário por vez e melhora a matriz de distâncias.', custo: 'Θ(V³)',
  campos: [cG('1 2 3\n1 3 8\n1 5 -4\n2 4 1\n2 5 7\n3 2 4\n4 1 2\n4 3 -5\n5 4 6', 'Uma aresta por linha: A B peso'), cDir('s')],
  pseudo: ['D = matriz de pesos (0 na diagonal, ∞ sem aresta)', 'para cada intermediário k', '  para cada par (i, j)', '    se D[i][k] + D[k][j] < D[i][j]', '      D[i][j] = D[i][k] + D[k][j];  Pred[i][j] = Pred[k][j]'],
  gerar(p) {
    const g = lerGrafo(p.g), n = g.vs.length, dir = p.dir !== 'n'; if (n > 8) falha('Use no máximo 8 vértices, para a matriz caber na tela.')
    const ix = (v: string) => g.vs.indexOf(v), D: number[][] = g.vs.map((_, i) => g.vs.map((_, j) => (i === j ? 0 : Infinity))), P: (string | null)[][] = g.vs.map(() => g.vs.map(() => null))
    g.as.forEach((a) => { const L = dir ? [[a.u, a.v]] : [[a.u, a.v], [a.v, a.u]]; L.forEach(([u, v]) => { if (a.p < D[ix(u)][ix(v)]) { D[ix(u)][ix(v)] = a.p; P[ix(u)][ix(v)] = u } }) })
    const ps: Passo[] = [], put = (txt: string, l: number, ex: object = {}, marco?: string) => ps.push({ txt, l, marco, viz: { t: 'matriz', vs: g.vs, D: D.map((r) => r.map((x) => (x === Infinity ? null : x))), P: P.map((r) => [...r]), ...ex } })
    put('D⁽⁰⁾: só arestas diretas. Pred[i][j] guarda o vértice que vem logo antes de j no caminho.', 0, {}, 'D(0)')
    for (let k = 0; k < n; k++) {
      put(`k = ${g.vs[k]}: agora os caminhos podem passar por ${g.vs[k]}. Uso a linha e a coluna destacadas.`, 1, { k }); let q = 0
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (D[i][k] + D[k][j] < D[i][j]) {
        const a = D[i][j]; D[i][j] = D[i][k] + D[k][j]; P[i][j] = P[k][j]; q++
        put(`De ${g.vs[i]} a ${g.vs[j]} passando por ${g.vs[k]}: ${D[i][k]} + (${D[k][j]}) = ${D[i][j]}, melhor que ${fmt(a)}.`, 4, { k, cel: [i, j], via: [[i, k], [k, j]] })
      }
      put(`D⁽${k + 1}⁾ pronta: ${q} melhoria(s) passando por ${g.vs[k]}.`, 1, { k }, `k = ${g.vs[k]}`)
    }
    const neg = D.findIndex((r, i) => r[i] < 0)
    put(neg >= 0 ? `D[${g.vs[neg]}][${g.vs[neg]}] ficou negativo: existe ciclo de peso negativo.` : 'Matriz final: cada célula tem a menor distância entre o par.', 1, {}, 'Fim')
    ps[ps.length - 1].res = neg >= 0 ? null : { vs: g.vs, D, P }; return ps
  },
}

const fluxo: Simulador = {
  id: 'fluxo', nome: 'Fluxo máximo', grupo: 'Grafos', topico: 'FX',
  resumo: 'Procura caminhos aumentantes no grafo residual até não haver mais nenhum.', custo: 'O(E · f*) no Ford-Fulkerson; O(V · E²) no Edmonds-Karp',
  campos: [cG('s a 16\ns c 13\na b 12\nc a 4\nb c 9\nc d 14\nd b 7\nb t 20\nd t 4', 'Uma aresta por linha: A B capacidade'), cOri('s', 'Fonte'), { id: 't', rot: 'Sorvedouro', tipo: 'texto', padrao: 't' }, { id: 'met', rot: 'Busca do caminho', tipo: 'opcao', padrao: 'bfs', opcoes: [['bfs', 'BFS (Edmonds-Karp)'], ['dfs', 'DFS (Ford-Fulkerson)']] }],
  pseudo: ['comece com fluxo 0 em todas as arestas', 'enquanto existir caminho de s a t no grafo residual', '  gargalo = menor capacidade residual do caminho', '  some o gargalo nas arestas do caminho', '  (nas arestas invertidas, desconte)', 'o fluxo que sai de s é máximo'],
  gerar(p) {
    const g = lerGrafo(p.g), s = origem(p, g, 's', 'A fonte'), t = origem(p, g, 't', 'O sorvedouro'); if (s === t) falha('Fonte e sorvedouro precisam ser vértices diferentes.')
    if (g.as.some((a) => a.p < 0)) falha('Capacidades não podem ser negativas.')
    const F = g.as.map(() => 0), f = new Fita(g, true, { camadas: true }); let tot = 0; const cams: string[] = []
    const res = () => { const o: Record<string, number> = {}; g.as.forEach((a, i) => { if (a.p > F[i]) o[`${a.u}|${a.v}`] = (o[`${a.u}|${a.v}`] ?? 0) + a.p - F[i]; if (F[i]) o[`${a.v}|${a.u}`] = (o[`${a.v}|${a.u}`] ?? 0) + F[i] }); return Object.entries(o).map(([k, q]) => { const [u, v] = k.split('|'); return { u, v, p: q } }) }
    const ex = (corR: Cores = {}): Partial<VizGrafo> => ({ rotA: Object.fromEntries(g.as.map((a, i) => [i, `${F[i]}/${a.p}`])), res: res(), corR, filas: [{ nome: 'Fluxo total', itens: [String(tot)] }, { nome: 'Caminhos usados', itens: [...cams] }] })
    f.p('Cada aresta mostra fluxo/capacidade. Ao lado fica o grafo residual: quanto ainda cabe em cada sentido.', 0, ex(), 'Início')
    for (let it = 1; it < 200; it++) {
      const R = res(), A: Record<string, { v: string; p: number; i: number }[]> = {}; g.vs.forEach((v) => (A[v] = [])); R.forEach((r, i) => A[r.u].push({ v: r.v, p: r.p, i })); g.vs.forEach((v) => A[v].sort((a, b) => ord(a.v, b.v)))
      const pai: Record<string, { u: string; i: number; p: number }> = {}, vis = new Set([s])
      if (p.met === 'dfs') { const go = (u: string): boolean => { if (u === t) return true; for (const e of A[u]) if (!vis.has(e.v)) { vis.add(e.v); pai[e.v] = { u, i: e.i, p: e.p }; if (go(e.v)) return true } return false }; go(s) }
      else { const q = [s]; while (q.length) { const u = q.shift()!; for (const e of A[u]) if (!vis.has(e.v)) { vis.add(e.v); pai[e.v] = { u, i: e.i, p: e.p }; q.push(e.v) } } }
      if (!pai[t]) {
        const corte = g.as.map((a, i) => ({ ...a, i })).filter((a) => vis.has(a.u) && !vis.has(a.v)); const ca: Cores = {}; corte.forEach((a) => (ca[a.i] = 'foco')); const cv: Cores = {}; vis.forEach((v) => (cv[v] = 'ok'))
        f.p(`Não há mais caminho de ${s} a ${t} no residual. Fluxo máximo = ${tot}. Corte mínimo: ${corte.map((a) => `${a.u}→${a.v} (${a.p})`).join(' + ') || 'vazio'} = ${corte.reduce((x, a) => x + a.p, 0)}.`, 5, ex(), 'Fim', cv, ca)
        return f.fim({ tot, cams, corte: corte.reduce((x, a) => x + a.p, 0), F: [...F] })
      }
      const c = [t]; while (c[0] !== s) c.unshift(pai[c[0]].u); const b = Math.min(...c.slice(1).map((v) => pai[v].p)); const cr: Cores = {}, cv: Cores = {}; c.slice(1).forEach((v) => (cr[pai[v].i] = 'comp')); c.forEach((v) => (cv[v] = 'comp'))
      f.p(`Caminho aumentante ${it}: ${c.join('→')}. Capacidades residuais: ${c.slice(1).map((v) => pai[v].p).join(', ')}. O gargalo é ${b}.`, 2, ex(cr), `Caminho ${it}`, cv)
      const ca: Cores = {}
      for (let i = 1; i < c.length; i++) { let r = b; g.as.forEach((a, j) => { if (r && a.u === c[i - 1] && a.v === c[i]) { const q = Math.min(r, a.p - F[j]); if (q) { F[j] += q; r -= q; ca[j] = 'troca' } } }); g.as.forEach((a, j) => { if (r && a.v === c[i - 1] && a.u === c[i]) { const q = Math.min(r, F[j]); if (q) { F[j] -= q; r -= q; ca[j] = 'foco' } } }) }
      tot += b; cams.push(`${c.join('→')} (+${b})`)
      f.p(`Envio ${b} por esse caminho.${Object.values(ca).includes('foco') ? ' Em coral, uma aresta usada ao contrário: parte do fluxo antigo foi desviada.' : ''} Fluxo total: ${tot}.`, 3, ex(), undefined, cv, ca)
    }
    return f.fim({ tot })
  },
}
export const grafos = [bfs, dfs, topo, scc, prim, kruskal, dijkstra, bellman, floyd, fluxo]
export type { Aresta, Tabela }
