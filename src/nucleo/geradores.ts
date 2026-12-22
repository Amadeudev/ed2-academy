import { resultado, rodar } from '../algoritmos/index'
import type { NoB, NoViz, Params } from '../algoritmos/tipos'
import type { Exercicio } from './exercicio'

export class Sorte {
  constructor(private s = Math.floor(Math.random() * 2 ** 31)) {}
  n(a: number, b: number) { this.s = (this.s * 1103515245 + 12345) % 2147483648; return a + Math.floor((this.s / 2147483648) * (b - a + 1)) }
  um<T>(v: readonly T[]) { return v[this.n(0, v.length - 1)] }
  mistura<T>(v: T[]) { const r = [...v]; for (let i = r.length - 1; i > 0; i--) { const j = this.n(0, i); [r[i], r[j]] = [r[j], r[i]] } return r }
  unicos(q: number, a: number, b: number) { const s = new Set<number>(); while (s.size < q) s.add(this.n(a, b)); return [...s] }
}
const L = (v: unknown[]) => v.join(', ')
const op = (r: Sorte, topico: string, enun: string, certa: string, erradas: string[], exp: string, ex: Partial<Exercicio> = {}): Exercicio => {
  const ops = r.mistura([certa, ...[...new Set(erradas)].filter((x) => x !== certa).slice(0, 3)]); return { topico, enun, tipo: 'op', ops, certa: ops.indexOf(certa), exp, ...ex }
}
const txt = (topico: string, enun: string, aceitas: (string | number)[], exp: string, ex: Partial<Exercicio> = {}): Exercicio => ({ topico, enun, tipo: 'txt', aceitas: aceitas.map(String), exp, ...ex })
const marco = (alg: string, p: Params, teste: (m: string) => boolean, n = 1) => rodar(alg, p).filter((x) => x.marco && teste(x.marco))[n - 1]
const vet = (r: Sorte, q = 6) => r.unicos(q, 1, 40)

const conexo = (r: Sorte, n: number, extra: number, dir = false) => {
  const V = 'ABCDEFGH'.slice(0, n).split(''), u = new Set<string>(), as: [string, string, number][] = [], ps = r.mistura(Array.from({ length: 20 }, (_, i) => i + 1))
  const add = (a: number, b: number) => { const k = a < b ? `${a}${b}` : `${b}${a}`; if (a === b || u.has(k)) return; u.add(k); as.push([V[a], V[b], ps.pop() ?? r.n(1, 20)]) }
  for (let i = 1; i < n; i++) add(r.n(Math.max(0, i - 3), i - 1), i)
  let t = 0; while (extra && t++ < 60) { const s = u.size, a = r.n(0, n - 1), b = r.n(0, n - 1); dir ? add(Math.min(a, b), Math.max(a, b)) : add(a, b); if (u.size > s) extra-- }
  return as.map((a) => a.join(' ')).join('\n')
}
const altB = (n: NoB | null): number => (n ? (n.f.length ? 1 + altB(n.f[0]) : 0) : -1)
const emOrdem = (n: NoViz | null | undefined): NoViz[] => (n ? [...emOrdem(n.e), n, ...emOrdem(n.d)] : [])

type Ger = (r: Sorte) => Exercicio
export const geradores: Record<string, Ger[]> = {
  FU: [
    (r) => { const b = r.um([2, 2, 2, 3, 10]), e = r.n(2, b === 2 ? 10 : 4); return txt('FU', `Quanto é log de ${b ** e} na base ${b}?`, [e], `A pergunta é: ${b} elevado a quanto dá ${b ** e}? Como ${b}^${e} = ${b ** e}, a resposta é ${e}.`) },
    (r) => { const n = r.n(10, 60); return txt('FU', `Quanto é 1 + 2 + 3 + … + ${n}?`, [(n * (n + 1)) / 2], `n(n + 1)/2 = ${n} × ${n + 1} / 2 = ${(n * (n + 1)) / 2}.`) },
    (r) => { const a = r.n(2, 6), b = r.n(2, 6); return txt('FU', `2^${a} · 2^${b} é igual a 2 elevado a quanto?`, [a + b], `Na multiplicação de potências de mesma base, os expoentes se somam: ${a} + ${b} = ${a + b}.`) },
    (r) => { const n = r.n(3, 6), k = r.n(1, 3); const f = (x: number): number => (x === 0 ? k : 2 + f(x - 1)); return txt('FU', `Quanto a função devolve em f(${n})?`, [f(n)], `Cada chamada soma 2 e diminui n em 1, até chegar a 0, que devolve ${k}. São ${n} somas de 2: ${n} × 2 + ${k} = ${f(n)}.`, { codigo: `int f(int n) {\n    if (n == 0) return ${k};\n    return 2 + f(n - 1);\n}` }) },
  ],
  AC: [
    (r) => { const a = r.n(3, 8), b = r.n(3, 9); return txt('AC', 'Quantas vezes `cont++` executa?', [a * b], `O laço de fora roda ${a} vezes. Em cada volta, o de dentro roda ${b}. Total: ${a} × ${b} = ${a * b}.`, { codigo: `for (int i = 0; i < ${a}; i++)\n    for (int j = 0; j < ${b}; j++)\n        cont++;` }) },
    (r) => { const e = r.n(3, 9), n = 2 ** e; return txt('AC', 'Quantas vezes `cont++` executa?', [e + 1], `i vale 1, 2, 4, …, ${n}. São as potências de 2^0 até 2^${e}: ${e + 1} valores.`, { codigo: `for (int i = 1; i <= ${n}; i = i * 2)\n    cont++;` }) },
    (r) => { const n = r.n(4, 12); return txt('AC', 'Quantas vezes `cont++` executa?', [(n * (n - 1)) / 2], `Para cada i, o laço de dentro roda i vezes: 0 + 1 + … + ${n - 1} = ${n} × ${n - 1} / 2 = ${(n * (n - 1)) / 2}.`, { codigo: `for (int i = 0; i < ${n}; i++)\n    for (int j = 0; j < i; j++)\n        cont++;` }) },
    (r) => {
      const c = r.um([
        ['for (int i = 0; i < n; i++)\n    for (int j = 1; j < n; j = j * 2)\n        cont++;', 'Θ(n log n)', 'O laço de fora roda n vezes; o de dentro dobra j, então roda cerca de log n vezes. O produto é n log n.'],
        ['for (int i = 0; i < n; i++)\n    cont++;\nfor (int j = 0; j < n; j++)\n    cont++;', 'Θ(n)', 'Os laços estão em sequência, não aninhados: n + n = 2n, que é Θ(n).'],
        ['for (int i = 0; i < n; i++)\n    for (int j = i; j < n; j++)\n        cont++;', 'Θ(n²)', 'A soma n + (n−1) + … + 1 = n(n+1)/2, cujo termo dominante é n².'],
        ['for (int i = 0; i < n; i++)\n    for (int j = 0; j < 100; j++)\n        cont++;', 'Θ(n)', 'O laço de dentro roda sempre 100 vezes, uma constante. Total: 100n, que é Θ(n).'],
        ['for (int i = n; i > 1; i = i / 2)\n    cont++;', 'Θ(log n)', 'i cai pela metade a cada volta: são cerca de log n voltas até chegar a 1.'],
        ['for (int i = 0; i < n; i++)\n    for (int j = 0; j < n; j++)\n        for (int k = 1; k < n; k = k * 3)\n            cont++;', 'Θ(n² log n)', 'Dois laços de n voltas e um que triplica k (log n voltas): n · n · log n.'],
      ] as const)
      return op(r, 'AC', 'Qual é a ordem de crescimento do número de execuções de `cont++`?', c[1], r.mistura(['Θ(n)', 'Θ(log n)', 'Θ(n log n)', 'Θ(n²)', 'Θ(n² log n)', 'Θ(n³)'].filter((x) => x !== c[1])), c[2], { codigo: c[0] })
    },
    (r) => { const a = r.n(2, 9), b = r.n(2, 40), c = r.um([['n³', 'n²', 'Θ(n³)'], ['n²', 'n log n', 'Θ(n²)'], ['n log n', 'n', 'Θ(n log n)'], ['2ⁿ', 'n³', 'Θ(2ⁿ)']] as const); return op(r, 'AC', `T(n) = ${b * 10}·${c[1]} + ${a}·${c[0]} + ${b}. Qual é a ordem de crescimento?`, c[2], ['Θ(n³)', 'Θ(n²)', 'Θ(n log n)', 'Θ(2ⁿ)', 'Θ(n)'], `${c[0]} cresce mais rápido que ${c[1]}, então domina. As constantes não entram.`) },
  ],
  RE: [
    (r) => {
      const b = r.um([2, 2, 3, 4]), e = r.n(0, b === 2 ? 3 : 2), a = b ** e, d = r.n(0, 3); const P = (x: number, l = false) => (x === 0 ? (l ? 'log n' : '1') : (x === 1 ? 'n' : `n^${x}`) + (l ? ' log n' : ''))
      const certa = `Θ(${d < e ? P(e) : d === e ? P(d, true) : P(d)})`; const k = d < e ? 1 : d === e ? 2 : 3
      return op(r, 'RE', `Resolva pelo método mestre: T(n) = ${a === 1 ? '' : a}T(n/${b}) + ${d === 0 ? '1' : P(d)}`, certa, [`Θ(${P(d, true)})`, `Θ(${P(e)})`, `Θ(${P(d)})`, `Θ(${P(e, true)})`, `Θ(${P(Math.max(d, e) + 1)})`], `a = ${a}, b = ${b}. log de ${a} na base ${b} é ${e}, então comparo f(n) = ${P(d)} com ${P(e)}. ${k === 1 ? `${P(e)} cresce mais: caso 1.` : k === 2 ? 'Crescem igual: caso 2, que acrescenta log n.' : 'f(n) cresce mais: caso 3 (a condição de regularidade vale para potências de n).'}`)
    },
    (r) => { const n = r.n(4, 7), a = r.n(1, 3), c = r.n(2, 5); let t = a; for (let i = 1; i <= n; i++) t += c; return txt('RE', `T(0) = ${a} e T(n) = T(n−1) + ${c}. Quanto vale T(${n})?`, [t], `Expandindo: são ${n} parcelas de ${c} mais o caso base ${a}. ${n} × ${c} + ${a} = ${t}.`) },
    (r) => { const e = r.n(2, 5), n = 2 ** e; let t = 1; for (let m = 2; m <= n; m *= 2) t = 2 * t + m; return txt('RE', `T(1) = 1 e T(n) = 2T(n/2) + n. Quanto vale T(${n})?`, [t], `A fórmula fechada é n log n + n: ${n} × ${e} + ${n} = ${t}.`) },
    (r) => { const c = r.um([['f(n/2);\n    f(n/2);\n    for (int i = 0; i < n; i++) cont++;', 'T(n) = 2T(n/2) + n'], ['f(n/2);\n    cont++;', 'T(n) = T(n/2) + 1'], ['f(n-1);\n    for (int i = 0; i < n; i++) cont++;', 'T(n) = T(n−1) + n'], ['f(n/3);\n    f(n/3);\n    f(n/3);\n    cont++;', 'T(n) = 3T(n/3) + 1']] as const); return op(r, 'RE', 'Qual recorrência descreve o custo desta função?', c[1], ['T(n) = 2T(n/2) + n', 'T(n) = T(n/2) + 1', 'T(n) = T(n−1) + n', 'T(n) = 3T(n/3) + 1', 'T(n) = 2T(n−1) + 1'], 'Conte as chamadas recursivas (o número na frente de T), veja o tamanho passado a cada uma e some o trabalho feito fora delas.', { codigo: `void f(int n) {\n    if (n <= 1) return;\n    ${c[0]}\n}` }) },
  ],
  OR: [
    (r) => { const v = vet(r), k = r.n(2, 3), m = marco('selecao', { v: L(v) }, (x) => x.startsWith('Volta'), k); return txt('OR', `Ordenação por seleção, crescente. Como fica [${L(v)}] depois de ${k} voltas do laço externo?`, [L((m.viz as any).v)], `Em cada volta, o menor do trecho restante é trocado com a primeira posição livre. Resultado: ${L((m.viz as any).v)}.`, { sim: { alg: 'selecao', p: { v: L(v) } } }) },
    (r) => { const v = vet(r), k = r.n(2, 4), m = marco('insercao', { v: L(v) }, (x) => x === `i = ${k}`); return txt('OR', `Ordenação por inserção, crescente. Como fica [${L(v)}] depois de encaixar o elemento da posição ${k} (a primeira posição é 0)?`, [L((m.viz as any).v)], `Os ${k + 1} primeiros ficam ordenados entre si; o resto não foi tocado: ${L((m.viz as any).v)}.`, { sim: { alg: 'insercao', p: { v: L(v) } } }) },
    (r) => { const v = vet(r, 7), u = r.um(['primeiro', 'ultimo']), m = marco('quick', { v: L(v), pivo: u }, (x) => x.startsWith('Pivô')); return txt('OR', `QuickSort com pivô no ${u === 'primeiro' ? 'primeiro elemento (partição do slide)' : 'último elemento (partição de Lomuto)'}. Como fica [${L(v)}] após a primeira partição?`, [L(m.res)], `O pivô ${u === 'primeiro' ? v[0] : v[6]} termina na posição definitiva, com menores à esquerda e maiores à direita: ${L(m.res)}.`, { sim: { alg: 'quick', p: { v: L(v), pivo: u } } }) },
    (r) => { const v = vet(r, 8), h = r.um([2, 3, 4]), m = marco('shell', { v: L(v), h: `${h}, 1` }, (x) => x === `h = ${h}`); return txt('OR', `Shellsort. Como fica [${L(v)}] ao fim do salto h = ${h}?`, [L(m.res)], `Cada elemento é comparado com o que está ${h} posições antes. O vetor fica ${h}-ordenado: ${L(m.res)}.`, { sim: { alg: 'shell', p: { v: L(v), h: `${h}, 1` } } }) },
    (r) => { const c = r.um([['é estável e usa vetor auxiliar', 'MergeSort'], ['faz no máximo n − 1 trocas, mas sempre Θ(n²) comparações', 'Ordenação por seleção'], ['se aproxima de O(n) quando o vetor já está quase ordenado', 'Ordenação por inserção'], ['tem custo médio O(n log n) e pior caso O(n²)', 'QuickSort']] as const); return op(r, 'OR', `Qual algoritmo ${c[0]}?`, c[1], ['MergeSort', 'Ordenação por seleção', 'Ordenação por inserção', 'QuickSort'], `${c[1]} ${c[0]}.`) },
  ],
  HS: [
    (r) => { const v = vet(r, r.n(6, 7)), t = r.um(['max', 'min']), m = marco('heap', { v: L(v), tipo: t }, (x) => x.endsWith('Heap')); return txt('HS', `Construa um ${t === 'max' ? 'MaxHeap' : 'MinHeap'} a partir de [${L(v)}], descendo os pais do último até a raiz. Qual é o vetor resultante?`, [L(m.res)], `Comece no último pai e desça cada um enquanto um filho vencer. Resultado: ${L(m.res)}.`, { sim: { alg: 'heap', p: { v: L(v), tipo: t } } }) },
    (r) => { const i = r.n(1, 9), q = r.um(['pai', 'e', 'd']); const a = q === 'pai' ? Math.floor((i - 1) / 2) : q === 'e' ? 2 * i + 1 : 2 * i + 2; return txt('HS', `Em um heap guardado em vetor com índices a partir de 0, qual é o índice do ${q === 'pai' ? 'pai' : q === 'e' ? 'filho esquerdo' : 'filho direito'} do nó de índice ${i}?`, [a], q === 'pai' ? `pai(i) = ⌊(i − 1)/2⌋ = ${a}.` : `${q === 'e' ? '2i + 1' : '2i + 2'} = ${a}.`) },
    (r) => { const v = vet(r, 6), p = { v: L(v) }, m = marco('heap', p, (x) => x.startsWith('Retira')), ps = rodar('heap', p); const i = ps.indexOf(m); let j = i; while (j + 1 < ps.length && !ps[j + 1].txt.startsWith('Troco a raiz')) j++; const w = (ps[j].viz as any).v; const h = marco('heap', p, (x) => x === 'MaxHeap').res; return txt('HS', `Este vetor já é um MaxHeap: [${L(h)}]. Como ele fica depois da primeira retirada da raiz, com o heap já corrigido?`, [L(w)], `${h[0]} vai para o fim, ${h[5]} sobe para a raiz e desce até o lugar certo: ${L(w)}.`, { sim: { alg: 'heap', p: { v: L(h) } } }) },
  ],
  OL: [
    (r) => { const v = Array.from({ length: 7 }, () => r.n(0, 5)); const m = marco('counting', { v: L(v) }, (x) => x === 'Acumulado'); return txt('OL', `Counting Sort em [${L(v)}]. Qual é o vetor C depois de acumular as contagens? (valores de 0 a ${Math.max(...v)})`, [L(m.res)], `C[i] passa a guardar quantos elementos são menores ou iguais a i: ${L(m.res)}.`, { sim: { alg: 'counting', p: { v: L(v) } } }) },
    (r) => { const v = r.unicos(6, 100, 999), k = r.n(1, 2), m = marco('radix', { v: L(v) }, (x) => ['unidades', 'dezenas'].includes(x), k); return txt('OL', `Radix Sort em [${L(v)}]. Como fica o vetor depois de ordenar pelas ${k === 1 ? 'unidades' : 'unidades e, em seguida, pelas dezenas'}?`, [L(m.res)], `A ordem entre números com o mesmo dígito é mantida: ${L(m.res)}.`, { sim: { alg: 'radix', p: { v: L(v) } } }) },
  ],
  PM: [
    (r) => { const v = r.unicos(r.n(9, 12), 1, 60).sort((a, b) => a - b), x = r.um(v); let a = 0, b = v.length - 1, q = 0; const c: number[] = []; for (;;) { const m = Math.floor((a + b) / 2); q++; c.push(v[m]); if (v[m] === x) break; if (x < v[m]) b = m - 1; else a = m + 1 } return txt('PM', `Pesquisa binária de ${x} em [${L(v)}], com meio = ⌊(início + fim)/2⌋. Quantos elementos são comparados com ${x}?`, [q], `Comparações: ${c.join(' → ')}. Total: ${q}.`) },
  ],
  HA: [
    (r) => { const m = r.um([7, 8, 10, 11]), met = r.um(['linear', 'quadratica', 'duplo']), h2 = '5 - (k mod 5)', ks = r.unicos(5, 10, 99), p: Params = { ops: ks.map((k) => '+' + k).join(' '), m: String(m), met, h2 }, t = resultado('hash', p) as (number | null)[], k = ks[4], i = t.indexOf(k); return txt('HA', `Tabela com m = ${m} e h(k) = k mod ${m}. Insira ${L(ks)} nesta ordem, com ${met === 'linear' ? 'tentativa linear' : met === 'quadratica' ? 'tentativa quadrática do slide: h(x, i) = (h(x, i−1) + i) mod m' : 'hash duplo e h2(k) = 5 − (k mod 5)'}. Em que posição fica ${k}? (Se não couber, responda "não cabe".)`, i < 0 ? ['não cabe', 'nao cabe'] : [i], i < 0 ? `As tentativas nunca chegam a uma posição livre para ${k}.` : `Tabela final: ${t.map((x, j) => `${j}: ${x ?? 'vazia'}`).join('; ')}.`, { sim: { alg: 'hash', p } }) },
    (r) => { const m = r.n(8, 20), n = r.n(3, m); return txt('HA', `Uma tabela de ${m} posições guarda ${n} chaves. Qual é o fator de carga? (Responda como fração n/m.)`, [`${n}/${m}`, (n / m).toFixed(2), (n / m).toFixed(2).replace('.', ',')], `α = n/m = ${n}/${m} ≈ ${(n / m).toFixed(2).replace('.', ',')}.`) },
  ],
  AV: [
    (r) => { const ks = r.unicos(6, 1, 60), p = { ops: ks.map((k) => '+' + k).join(' ') }, f = resultado('avl', p); return txt('AV', `Insira ${L(ks)} em uma AVL vazia, nesta ordem. Qual chave fica na raiz?`, [f.raiz.k], `Depois de ${f.rot} rotação(ões) simples, a raiz é ${f.raiz.k}. Confira passo a passo no laboratório.`, { sim: { alg: 'avl', p } }) },
    (r) => { const h = r.n(3, 6), m = [1, 2]; for (let i = 2; i <= h; i++) m.push(m[i - 1] + m[i - 2] + 1); return txt('AV', `Qual é o menor número de nós de uma AVL de altura ${h}? (Árvore com um só nó tem altura 0.)`, [m[h]], `m(h) = m(h−1) + m(h−2) + 1: ${m.map((x, i) => `m(${i}) = ${x}`).join(', ')}.`) },
    (r) => { const c = r.um([['+2', '0 ou +1', 'Rotação simples à esquerda'], ['+2', '−1', 'Rotação dupla à esquerda'], ['−2', '0 ou −1', 'Rotação simples à direita'], ['−2', '+1', 'Rotação dupla à direita']] as const); return op(r, 'AV', `Com FB = altura(direita) − altura(esquerda), um nó ficou com FB ${c[0]} e o filho do lado mais alto tem FB ${c[1]}. O que fazer?`, c[2], ['Rotação simples à esquerda', 'Rotação dupla à esquerda', 'Rotação simples à direita', 'Rotação dupla à direita'], 'FB positivo pede rotação à esquerda; negativo, à direita. Sinais contrários entre pai e filho pedem rotação dupla (aula 11, p. 21 e 22).') },
  ],
  RN: [
    (r) => { const ks = r.unicos(6, 1, 60), p = { ops: ks.map((k) => '+' + k).join(' ') }, f = resultado('rn', p), v = emOrdem(f.raiz).filter((n) => n.c === 'V').map((n) => n.k); return txt('RN', `Insira ${L(ks)} em uma rubro-negra vazia, nesta ordem. Quais chaves terminam vermelhas? (em ordem crescente; se nenhuma, responda "nenhuma")`, [v.length ? L(v) : 'nenhuma'], `Vermelhas: ${v.length ? L(v) : 'nenhuma'}. A raiz é ${f.raiz.k}.`, { sim: { alg: 'rn', p } }) },
    (r) => { const c = r.um([['o tio é vermelho', 'Recolorir pai, tio e avô e subir para o avô'], ['o tio é preto e os três nós formam um joelho', 'Rotacionar o pai e seguir para o caso em linha'], ['o tio é preto e os três nós estão em linha', 'Recolorir pai e avô e rotacionar o avô']] as const); return op(r, 'RN', `Na inserção, nó e pai são vermelhos e ${c[0]}. O que fazer?`, c[1], ['Recolorir pai, tio e avô e subir para o avô', 'Rotacionar o pai e seguir para o caso em linha', 'Recolorir pai e avô e rotacionar o avô', 'Pintar o nó inserido de preto'], 'O tio decide: vermelho pede troca de cores; preto (ou nulo) pede rotação.') },
  ],
  AB: [
    (r) => { const t = r.n(2, 6), q = r.um(['max', 'min', 'f']); return txt('AB', `Em uma árvore B de grau mínimo t = ${t}, qual é o número ${q === 'max' ? 'máximo de chaves em um nó' : q === 'min' ? 'mínimo de chaves em um nó que não é a raiz' : 'máximo de filhos de um nó'}?`, [q === 'max' ? 2 * t - 1 : q === 'min' ? t - 1 : 2 * t], `Fora a raiz, cada nó tem de t − 1 = ${t - 1} a 2t − 1 = ${2 * t - 1} chaves e no máximo 2t = ${2 * t} filhos.`) },
    (r) => { const m = r.um([3, 4, 5]), ks = r.unicos(m === 5 ? 9 : 7, 1, 60), p = { ops: ks.map((k) => '+' + k).join(' '), modo: 'm', g: String(m) }, f = resultado('b', p), aux = resultado('b', { ...p, med: 'd' }); return txt('AB', `Árvore B de ordem ${m} (no máximo ${m} filhos, ${m - 1} chaves), vazia. Insira ${L(ks)}, dividindo quando o nó estoura${m === 4 ? ' e subindo a mediana da esquerda' : ''}. Quais chaves ficam na raiz?`, [L(f.raiz.ks)], `Raiz: ${L(f.raiz.ks)}, com altura ${altB(f.raiz)}. Foram ${f.divs} divisão(ões).${m === 4 ? ` Com a mediana da direita, a raiz seria ${L(aux.raiz.ks)}.` : ''}`, { sim: { alg: 'b', p } }) },
  ],
  GR: [
    (r) => { const n = r.n(4, 12); return txt('GR', `Quantas arestas tem um grafo completo não direcionado com ${n} vértices?`, [(n * (n - 1)) / 2], `V(V − 1)/2 = ${n} × ${n - 1} / 2 = ${(n * (n - 1)) / 2}.`) },
    (r) => { const e = r.n(5, 20); return txt('GR', `Um grafo não direcionado tem ${e} arestas. Qual é a soma dos graus de todos os vértices?`, [2 * e], `Cada aresta soma 1 ao grau de dois vértices: 2 × ${e} = ${2 * e}.`) },
    (r) => { const g = conexo(r, 6, 3), v = r.um('ABCDEF'.split('')), q = g.split('\n').filter((l) => l.split(' ').slice(0, 2).includes(v)).length; return txt('GR', `Qual é o grau do vértice ${v}?`, [q], `${q} aresta(s) tocam ${v}.`, { grafo: { g, dir: false, pesos: false } }) },
  ],
  BF: [
    (r) => { const g = conexo(r, 7, 3), f = resultado('bfs', { g, s: 'A', dir: 'n' }); return txt('BF', 'Faça a BFS a partir de A, com vizinhos em ordem alfabética. Qual é a ordem de visita?', [L(f.ordem)], `Ordem: ${L(f.ordem)}. Quem entra primeiro na fila sai primeiro.`, { grafo: { g, dir: false, pesos: false }, sim: { alg: 'bfs', p: { g, s: 'A', dir: 'n' } } }) },
    (r) => { const g = conexo(r, 7, 2), f = resultado('bfs', { g, s: 'A', dir: 'n' }), v = f.ordem[6]; return txt('BF', `Qual é a distância, em número de arestas, de A até ${v}?`, [f.d[v]], `A BFS alcança ${v} na camada ${f.d[v]}.`, { grafo: { g, dir: false, pesos: false }, sim: { alg: 'bfs', p: { g, s: 'A', dir: 'n' } } }) },
  ],
  DF: [
    (r) => { const g = conexo(r, 7, 3), f = resultado('dfs', { g, s: 'A', dir: 'n' }); return txt('DF', 'Faça a DFS a partir de A, com vizinhos em ordem alfabética. Qual é a ordem de descoberta?', [L(f.ordem)], `Ordem: ${L(f.ordem)}.`, { grafo: { g, dir: false, pesos: false }, sim: { alg: 'dfs', p: { g, s: 'A', dir: 'n' } } }) },
    (r) => { const g = conexo(r, 6, 3), f = resultado('dfs', { g, s: 'A', dir: 'n' }), v = r.um('BCDEF'.split('')); return txt('DF', `DFS a partir de A, vizinhos em ordem alfabética, tempo começando em 1. Quais são os tempos de descoberta e término de ${v}? (formato d/f)`, [`${f.d[v]}/${f.t[v]}`], `${v} é descoberto em ${f.d[v]} e encerrado em ${f.t[v]}.`, { grafo: { g, dir: false, pesos: false }, sim: { alg: 'dfs', p: { g, s: 'A', dir: 'n' } } }) },
  ],
  OT: [
    (r) => {
      const g = conexo(r, 6, 3, true), as = g.split('\n').map((l) => l.split(' ')), val = (o: string[]) => as.every(([a, b]) => o.indexOf(a) < o.indexOf(b)), certa = resultado('topo', { g }) as string[]
      const er: string[] = []; let t = 0; while (er.length < 3 && t++ < 300) { const m = r.mistura(certa); if (!val(m)) er.push(L(m)) }
      return op(r, 'OT', 'Qual das sequências é uma ordenação topológica do grafo?', L(certa), er, 'Em uma ordenação topológica, toda aresta aponta de um vértice para outro que vem depois. Nas demais, pelo menos uma aresta aponta para trás.', { grafo: { g, dir: true, pesos: false }, sim: { alg: 'topo', p: { g } } })
    },
  ],
  CC: [
    (r) => { const g = conexo(r, 6, 4), h = g.split('\n').map((l) => { const [a, b] = l.split(' '); return r.n(0, 1) ? `${a} ${b}` : `${b} ${a}` }).join('\n'), f = resultado('scc', { g: h, s: 'A' }) as string[][]; return txt('CC', 'Quantos componentes fortemente conectados tem o grafo?', [f.length], `São ${f.length}: ${f.map((c) => `{${[...c].sort().join(', ')}}`).join(' ')}. Vértice sozinho também conta.`, { grafo: { g: h, dir: true, pesos: false }, sim: { alg: 'scc', p: { g: h, s: 'A' } } }) },
  ],
  PR: [(r) => { const g = conexo(r, 6, 4), f = resultado('prim', { g, s: 'A' }); const o = rodar('prim', { g, s: 'A' }).filter((p) => p.marco?.startsWith('Entra')).map((p) => p.marco!.slice(6)); return txt('PR', 'Execute o Prim a partir de A. Em que ordem os vértices entram na árvore?', [L(o)], `Ordem: ${L(o)}. Arestas: ${L(f.esc)}. Custo ${f.tot}.`, { grafo: { g, dir: false, pesos: true }, sim: { alg: 'prim', p: { g, s: 'A' } } }) }],
  KR: [(r) => { const g = conexo(r, 6, 4), f = resultado('kruskal', { g }), k = r.n(2, 3), a = f.esc[k].split(' ')[0]; return txt('KR', `Execute o Kruskal. Qual é a ${k + 1}ª aresta aceita? (ex.: A-B)`, [a, a.split('-').reverse().join('-')], `Aceitas, em ordem: ${L(f.esc)}.`, { grafo: { g, dir: false, pesos: true }, sim: { alg: 'kruskal', p: { g } } }) }],
  MST: [(r) => { const g = conexo(r, 6, 4), f = resultado('kruskal', { g }); return txt('MST', 'Qual é o custo da árvore geradora mínima?', [f.tot], `Arestas da árvore: ${L(f.esc)}. Soma: ${f.tot}.`, { grafo: { g, dir: false, pesos: true }, sim: { alg: 'kruskal', p: { g } } }) }],
  DJ: [
    (r) => { const g = conexo(r, 6, 4), p = { g, s: 'A', dir: 'n' }, f = resultado('dijkstra', p), v = f.ordem[r.n(3, 5)]; return txt('DJ', `Execute o Dijkstra a partir de A. Qual é a menor distância até ${v}?`, [f.d[v]], `d[${v}] = ${f.d[v]}. Distâncias: ${Object.entries(f.d).map(([k, x]) => `${k} = ${x}`).join(', ')}.`, { grafo: { g, dir: false, pesos: true }, sim: { alg: 'dijkstra', p } }) },
    (r) => { let g = '', f: any; do { g = conexo(r, 6, 4); f = resultado('dijkstra', { g, s: 'A', dir: 'n' }) } while (new Set(Object.values(f.d)).size < 6); return txt('DJ', 'Execute o Dijkstra a partir de A. Em que ordem os vértices são fechados?', [L(f.ordem)], `Fecha sempre o aberto de menor distância: ${f.ordem.map((v: string) => `${v} (${f.d[v]})`).join(', ')}.`, { grafo: { g, dir: false, pesos: true }, sim: { alg: 'dijkstra', p: { g, s: 'A', dir: 'n' } } }) },
  ],
  BE: [(r) => { const g = conexo(r, 5, 4, true).split('\n').map((l) => { const [a, b, w] = l.split(' '); return `${a} ${b} ${r.n(0, 3) ? w : -r.n(1, 5)}` }).join('\n'), f = resultado('bellman', { g, s: 'A' }), al = Object.keys(f.d).filter((v) => v !== 'A' && f.d[v] < Infinity), v = r.um(al); return txt('BE', `Execute o Bellman-Ford a partir de A. Qual é a menor distância até ${v}?`, [f.d[v]], `d[${v}] = ${f.d[v]}. Pesos negativos são permitidos, desde que não haja ciclo negativo.`, { grafo: { g, dir: true, pesos: true }, sim: { alg: 'bellman', p: { g, s: 'A' } } }) }],
  FW: [(r) => { const g = conexo(r, 4, 3).replace(/[A-D]/g, (x) => String('ABCD'.indexOf(x) + 1)), p = { g, dir: 'n' }, f = resultado('floyd', p), i = r.n(0, 1), j = r.n(2, 3); return txt('FW', `Qual é o valor de D[${i + 1}][${j + 1}] na matriz final do Floyd-Warshall?`, [f.D[i][j]], `Linha ${i + 1} da matriz final: ${L(f.D[i])}.`, { grafo: { g, dir: false, pesos: true }, sim: { alg: 'floyd', p } }) }],
  FX: [(r) => {
    const c = () => r.n(2, 14), g = `s a ${c()}\ns b ${c()}\na b ${c()}\na c ${c()}\nb d ${c()}\nc d ${c()}\nc t ${c()}\nd t ${c()}`, p = { g, s: 's', t: 't' }, f = resultado('fluxo', p); return txt('FX', 'Qual é o fluxo máximo de s a t?', [f.tot], `Fluxo máximo ${f.tot}, igual à capacidade do corte mínimo. Caminhos: ${L(f.cams)}.`, { grafo: { g, dir: true, pesos: true }, sim: { alg: 'fluxo', p } })
  }],
}
export const temGerador = (t: string) => !!geradores[t]
export function gerar(topico: string, semente?: number): Exercicio { const r = new Sorte(semente); const g = geradores[topico]; return r.um(g)(r) }
