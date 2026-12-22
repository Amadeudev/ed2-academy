import { Campo, Chave, Cores, Passo, Simulador, VizVetor, cmp, falha, lerLista, lerNumeros } from './tipos'

const cVetor = (padrao: string, ajuda = 'Números ou letras, separados por vírgula.'): Campo => ({ id: 'v', rot: 'Vetor', tipo: 'texto', padrao, ajuda })
const cOrdem: Campo = { id: 'ordem', rot: 'Ordem', tipo: 'opcao', padrao: 'c', opcoes: [['c', 'Crescente'], ['d', 'Decrescente']] }

class Fita {
  ps: Passo[] = []
  constructor(public v: (Chave | null)[]) {}
  prontos = new Set<number>()
  p(txt: string, l: number, cor: Cores = {}, extra: Partial<VizVetor> = {}, marco?: string) {
    const c: Cores = {}
    this.prontos.forEach((i) => (c[i] = 'ok'))
    this.ps.push({ txt, l, marco, viz: { t: 'vetor', v: [...this.v], cor: { ...c, ...cor }, ...extra } })
  }
  fim(l: number, extra: Partial<VizVetor> = {}, txt?: string) {
    this.v.forEach((_, i) => this.prontos.add(i))
    this.p(txt ?? `Vetor ordenado: ${this.v.join(', ')}.`, l, {}, extra, 'Fim')
    this.ps[this.ps.length - 1].res = [...this.v]
    return this.ps
  }
}
const sentido = (o?: string) => (a: Chave, b: Chave) => (o === 'd' ? cmp(b, a) : cmp(a, b))
const troca = (v: any[], i: number, j: number) => { [v[i], v[j]] = [v[j], v[i]] }

const bolha: Simulador = {
  id: 'bolha', nome: 'Bubble Sort', grupo: 'Ordenação', topico: 'OR',
  resumo: 'Compara vizinhos e empurra o maior para o fim a cada passada.', custo: 'O(n²); O(n) se já ordenado',
  campos: [cVetor('5, 1, 4, 2, 8'), cOrdem],
  pseudo: ['para i de n-1 até 1', '  trocou = falso', '  para j de 0 até i-1', '    se v[j] > v[j+1]', '      troque v[j] e v[j+1]; trocou = verdadeiro', '  se não trocou, pare'],
  gerar(p) {
    const f = new Fita(lerLista(p.v)), v = f.v as Chave[], c = sentido(p.ordem), n = v.length
    f.p('Vetor inicial. Cada passada leva o maior elemento ainda solto para o fim.', 0, {}, {}, 'Início')
    for (let i = n - 1; i > 0; i--) {
      let trocou = false
      for (let j = 0; j < i; j++) {
        const t = c(v[j], v[j + 1]) > 0
        f.p(`Comparo os vizinhos ${v[j]} e ${v[j + 1]}. ${t ? 'Estão fora de ordem.' : 'Já estão em ordem.'}`, 3, { [j]: 'comp', [j + 1]: 'comp' })
        if (t) { troca(v, j, j + 1); trocou = true; f.p(`Troco: ${v[j]} vem antes de ${v[j + 1]}.`, 4, { [j]: 'troca', [j + 1]: 'troca' }) }
      }
      f.prontos.add(i)
      f.p(`Fim da passada ${n - i}: ${v[i]} chegou à posição definitiva.`, 5, {}, {}, `Passada ${n - i}`)
      if (!trocou) { f.p('Nenhuma troca nesta passada: o vetor já está ordenado e o algoritmo pode parar.', 5); break }
    }
    return f.fim(5)
  },
}

const selecao: Simulador = {
  id: 'selecao', nome: 'Selection Sort', grupo: 'Ordenação', topico: 'OR',
  resumo: 'Procura o menor do trecho restante e o coloca na próxima posição.', custo: 'Θ(n²) comparações sempre; no máximo n−1 trocas',
  campos: [cVetor('5, 2, 4, 6, 1, 3'), cOrdem],
  pseudo: ['para i de 0 até n-2', '  min = i', '  para j de i+1 até n-1', '    se v[j] < v[min] então min = j', '  troque v[i] e v[min]'],
  gerar(p) {
    const f = new Fita(lerLista(p.v)), v = f.v as Chave[], c = sentido(p.ordem), n = v.length, q = p.ordem === 'd' ? 'maior' : 'menor'
    f.p(`Vetor inicial. A cada volta procuro o ${q} elemento do trecho ainda não ordenado.`, 0, {}, {}, 'Início')
    for (let i = 0; i < n - 1; i++) {
      let m = i
      f.p(`Volta ${i + 1}: suponho que o ${q} é ${v[i]}, na posição ${i}.`, 1, { [i]: 'foco' }, { pont: { min: m } })
      for (let j = i + 1; j < n; j++) {
        const t = c(v[j], v[m]) < 0
        f.p(`Comparo ${v[j]} com o ${q} atual (${v[m]}). ${t ? `${v[j]} passa a ser o ${q}.` : 'Nada muda.'}`, 3, { [m]: 'foco', [j]: 'comp' }, { pont: { min: m, j } })
        if (t) m = j
      }
      const a = v[i]
      if (m !== i) { troca(v, i, m); f.p(`Troco ${a} com ${v[i]}, o ${q} encontrado.`, 4, { [i]: 'troca', [m]: 'troca' }) }
      f.prontos.add(i)
      f.p(`${v[i]} está na posição definitiva ${i}${m === i ? ' (já estava no lugar, sem troca)' : ''}.`, 4, {}, {}, `Volta ${i + 1}`)
    }
    return f.fim(0)
  },
}

const insercao: Simulador = {
  id: 'insercao', nome: 'Insertion Sort', grupo: 'Ordenação', topico: 'OR',
  resumo: 'Encaixa cada elemento no lugar certo entre os que já estão ordenados.', custo: 'O(n²) no pior caso; O(n) se já ordenado',
  campos: [cVetor('3, 8, 5, 4, 1'), cOrdem],
  pseudo: ['para i de 1 até n-1', '  x = v[i];  j = i-1', '  enquanto j >= 0 e v[j] > x', '    v[j+1] = v[j];  j = j-1', '  v[j+1] = x'],
  gerar(p) {
    const f = new Fita(lerLista(p.v)), v = f.v, c = sentido(p.ordem), n = v.length
    f.p('O primeiro elemento, sozinho, já forma um trecho ordenado.', 0, { 0: 'ok' }, {}, 'Início')
    for (let i = 1; i < n; i++) {
      const x = v[i] as Chave
      const ord = (ate: number, sem?: number) => { const o: Cores = {}; for (let a = 0; a <= ate; a++) if (a !== sem) o[a] = 'ok'; return o }
      let j = i - 1
      f.p(`Pego x = ${x} (posição ${i}) para encaixar no trecho ordenado à esquerda.`, 1, { ...ord(i - 1), [i]: 'foco' }, { aux: [{ nome: 'x', v: [x] }] })
      v[i] = null
      while (j >= 0 && c(v[j] as Chave, x) > 0) {
        f.p(`${v[j]} deve ficar depois de ${x}: copio ${v[j]} uma casa para a direita.`, 3, { ...ord(i, j + 1), [j]: 'comp' }, { aux: [{ nome: 'x', v: [x] }] })
        v[j + 1] = v[j]; v[j] = null; j--
      }
      const mot = j < 0 ? 'Cheguei ao início do vetor' : `${v[j]} não precisa andar`
      v[j + 1] = x
      f.p(`${mot}. Coloco ${x} na posição ${j + 1}.`, 4, { ...ord(i), [j + 1]: 'troca' }, {}, `i = ${i}`)
    }
    return f.fim(0)
  },
}

export const saltosKnuth = (n: number) => { let h = 1; while (h < n) h = 3 * h + 1; const r: number[] = []; while ((h = Math.floor((h - 1) / 3)) > 0) r.push(h); return r.length ? r : [1] }

const shell: Simulador = {
  id: 'shell', nome: 'Shellsort', grupo: 'Ordenação', topico: 'OR',
  resumo: 'Inserção com saltos: primeiro compara elementos distantes, depois aproxima.', custo: 'Depende dos saltos; a análise exata é difícil',
  campos: [cVetor('34, 8, 64, 51, 32, 21'), { id: 'h', rot: 'Saltos h', tipo: 'texto', padrao: '', ajuda: 'Ex.: 3, 2, 1. Vazio usa a sequência do slide: 1, 4, 13, 40…' }, cOrdem],
  pseudo: ['para cada salto h, do maior ao menor', '  para i de h até n-1', '    x = v[i];  j = i', '    enquanto j >= h e v[j-h] > x', '      v[j] = v[j-h];  j = j-h', '    v[j] = x'],
  gerar(p) {
    const f = new Fita(lerLista(p.v)), v = f.v as Chave[], c = sentido(p.ordem), n = v.length
    const hs = p.h?.trim() ? lerNumeros(p.h) : saltosKnuth(n)
    if (hs[hs.length - 1] !== 1) falha('O último salto precisa ser 1. É ele que garante a ordenação.')
    if (hs.some((h) => h < 1 || !Number.isInteger(h))) falha('Os saltos devem ser inteiros positivos.')
    f.p(`Saltos usados: ${hs.join(', ')}. O último é sempre 1, igual à ordenação por inserção.`, 0, {}, {}, 'Início')
    for (const h of hs) {
      for (let i = h; i < n; i++) {
        const x = v[i]; let j = i
        f.p(`h = ${h}: pego x = ${x} e olho para ${h} posição(ões) atrás.`, 2, { [i]: 'foco' })
        while (j >= h) {
          const t = c(v[j - h], x) > 0
          f.p(`Comparo ${v[j - h]} (posição ${j - h}) com x = ${x}. ${t ? `${v[j - h]} salta para a posição ${j}.` : 'Já está em ordem.'}`, t ? 4 : 3, { [j - h]: 'comp', [j]: 'foco' })
          if (!t) break
          v[j] = v[j - h]; v[j - h] = x; j -= h
        }
      }
      f.p(`Fim de h = ${h}. O vetor está ${h}-ordenado: ${v.join(', ')}.`, 0, {}, {}, `h = ${h}`)
      f.ps[f.ps.length - 1].res = [...v]
    }
    return f.fim(0)
  },
}

const merge: Simulador = {
  id: 'merge', nome: 'Merge Sort', grupo: 'Ordenação', topico: 'OR',
  resumo: 'Divide ao meio até sobrar um elemento e intercala as metades ordenadas.', custo: 'Θ(n log n) sempre; usa vetor auxiliar',
  campos: [cVetor('34, 8, 64, 51, 32, 21'), cOrdem],
  pseudo: ['ordena(ini, fim)', '  se ini >= fim, volte', '  meio = (ini + fim) / 2', '  ordena(ini, meio);  ordena(meio+1, fim)', '  intercala: copie sempre o menor das duas pontas', '  copie o auxiliar de volta para v'],
  gerar(p) {
    const f = new Fita(lerLista(p.v, 16)), v = f.v as Chave[], c = sentido(p.ordem)
    const fx = (a: number, b: number, k: 'foco' | 'comp' | 'ok' = 'foco') => { const o: Cores = {}; v.forEach((_, i) => (o[i] = i >= a && i <= b ? k : 'fraco')); return o }
    const ord = (a: number, b: number) => {
      if (a >= b) return
      const m = Math.floor((a + b) / 2)
      f.p(`Divido [${v.slice(a, b + 1).join(', ')}] em [${v.slice(a, m + 1).join(', ')}] e [${v.slice(m + 1, b + 1).join(', ')}].`, 2, fx(a, b), { pont: { ini: a, meio: m, fim: b } })
      ord(a, m); ord(m + 1, b)
      const aux: Chave[] = []; let i = a, j = m + 1
      f.p(`Intercalo as partes ordenadas [${v.slice(a, m + 1).join(', ')}] e [${v.slice(m + 1, b + 1).join(', ')}].`, 4, fx(a, b), { pont: { i, j }, aux: [{ nome: 'auxiliar', v: [] }] })
      while (i <= m || j <= b) {
        const esq = j > b || (i <= m && c(v[i], v[j]) <= 0), k = esq ? i : j
        const t = i > m ? `A parte esquerda acabou: copio ${v[k]}.` : j > b ? `A parte direita acabou: copio ${v[k]}.` : `Comparo ${v[i]} e ${v[j]}: copio ${v[k]}.${cmp(v[i], v[j]) === 0 ? ' Em empate, o da esquerda vai primeiro (estabilidade).' : ''}`
        const co = fx(a, b); if (i <= m) co[i] = 'comp'; if (j <= b) co[j] = 'comp'
        const pt: Record<string, number> = {}; if (i <= m) pt.i = i; if (j <= b) pt.j = j
        aux.push(v[k]); esq ? i++ : j++
        f.p(t, 4, co, { pont: pt, aux: [{ nome: 'auxiliar', v: [...aux], cor: { [aux.length - 1]: 'troca' } }] })
      }
      aux.forEach((x, q) => (v[a + q] = x))
      f.p(`Copio de volta: posições ${a} a ${b} ordenadas.`, 5, fx(a, b, 'ok'), {}, `[${a}..${b}]`)
    }
    f.p('Vetor inicial. Divido até sobrar um elemento em cada parte.', 0, {}, {}, 'Início')
    ord(0, v.length - 1)
    return f.fim(0)
  },
}

/** Partição do slide (aula 6, p. 32): pivô no primeiro elemento e dois índices que se aproximam. */
export function particaoSlide(v: Chave[], ini: number, fim: number, c = cmp, ver?: (t: string, l: number, i: number, f: number, tr?: boolean) => void) {
  const pivo = v[ini]; let i = ini + 1, f = fim
  while (i <= f) {
    if (c(v[i], pivo) <= 0) { ver?.(`v[i] = ${v[i]} não passa do pivô ${pivo}: i avança.`, 4, i, f); i++ }
    else if (c(pivo, v[f]) < 0) { ver?.(`v[f] = ${v[f]} fica depois do pivô ${pivo}: f recua.`, 5, i, f); f-- }
    else { ver?.(`${v[i]} e ${v[f]} estão nos lados errados: troco os dois.`, 6, i, f, true); troca(v, i, f); i++; f-- }
  }
  v[ini] = v[f]; v[f] = pivo
  return f
}

const quick: Simulador = {
  id: 'quick', nome: 'Quick Sort', grupo: 'Ordenação', topico: 'OR',
  resumo: 'Escolhe um pivô, separa menores e maiores e repete em cada lado.', custo: 'O(n log n) em média; O(n²) no pior caso',
  campos: [cVetor('23, 4, 67, -8, 90, 54, 21'), { id: 'pivo', rot: 'Pivô', tipo: 'opcao', padrao: 'primeiro', opcoes: [['primeiro', 'Primeiro (slide)'], ['ultimo', 'Último (Lomuto)'], ['meio', 'Central']], ajuda: 'O slide usa o primeiro. No central, o elemento do meio vai para o início e o resto é igual.' }, cOrdem],
  pseudo: ['ordena(ini, fim)', '  se ini >= fim, volte', '  pivo = v[ini];  i = ini+1;  f = fim', '  enquanto i <= f', '    se v[i] <= pivo: i++', '    senão se pivo < v[f]: f--', '    senão troque v[i] e v[f];  i++;  f--', '  coloque o pivô na posição f', '  ordena(ini, f-1);  ordena(f+1, fim)'],
  gerar(p) {
    const f = new Fita(lerLista(p.v, 18)), v = f.v as Chave[], c = sentido(p.ordem)
    const cores = (a: number, b: number, m: Cores) => { const o: Cores = {}; v.forEach((_, i) => { if (i < a || i > b) o[i] = f.prontos.has(i) ? 'ok' : 'fraco' }); return { ...o, ...m } }
    f.p('Vetor inicial.', 0, {}, {}, 'Início')
    const ord = (a: number, b: number) => {
      if (a > b) return
      if (a === b) { f.prontos.add(a); f.p(`Sobrou só ${v[a]}: já está no lugar.`, 1, cores(a, b, {})); return }
      let q: number
      if (p.pivo === 'ultimo') {
        const x = v[b]; let i = a - 1
        f.p(`Pivô = ${x}, o último do trecho. Quem não passa do pivô vai para a esquerda.`, 2, cores(a, b, { [b]: 'foco' }))
        for (let j = a; j < b; j++) {
          const t = c(v[j], x) <= 0
          if (t) { i++; troca(v, i, j) }
          f.p(t ? `${v[i]} vem antes do pivô: ocupa a posição ${i}.` : `${v[j]} vem depois do pivô: fica onde está.`, t ? 6 : 5, cores(a, b, { [b]: 'foco', [j]: 'comp', ...(t ? { [i]: 'troca' } : {}) }))
        }
        q = i + 1; troca(v, q, b)
      } else {
        if (p.pivo === 'meio') { const m = Math.floor((a + b) / 2); f.p(`Pivô central: ${v[m]}. Levo o pivô para o início do trecho.`, 2, cores(a, b, { [m]: 'foco', [a]: 'troca' })); troca(v, a, m) }
        f.p(`Pivô = ${v[a]}. O índice i procura quem é maior; o índice f procura quem é menor.`, 2, cores(a, b, { [a]: 'foco' }), { pont: { i: a + 1, f: b } })
        q = particaoSlide(v, a, b, c, (t, l, i, g, tr) => f.p(t, l, cores(a, b, { [i]: tr ? 'troca' : 'comp', [g]: tr ? 'troca' : 'comp', [a]: 'foco' }), { pont: { i, f: g } }))
      }
      f.prontos.add(q)
      f.p(`Pivô ${v[q]} na posição definitiva ${q}. Esquerda: [${v.slice(a, q).join(', ')}]. Direita: [${v.slice(q + 1, b + 1).join(', ')}].`, 7, cores(a, b, {}), {}, `Pivô ${v[q]}`)
      f.ps[f.ps.length - 1].res = [...v]
      ord(a, q - 1); ord(q + 1, b)
    }
    ord(0, v.length - 1)
    return f.fim(0)
  },
}

export function descer(v: Chave[], i: number, n: number, c: (a: Chave, b: Chave) => number, ver?: (t: string, m: Cores, l: number) => void) {
  for (;;) {
    const e = 2 * i + 1, d = e + 1; let m = i
    if (e < n && c(v[e], v[m]) > 0) m = e
    if (d < n && c(v[d], v[m]) > 0) m = d
    const fs = [e, d].filter((x) => x < n)
    if (!fs.length) return
    const co: Cores = { [i]: 'foco' }; fs.forEach((x) => (co[x] = 'comp'))
    if (m === i) { ver?.(`${v[i]} respeita a regra do heap em relação a ${fs.map((x) => v[x]).join(' e ')}: para aqui.`, co, 3); return }
    ver?.(`Comparo ${v[i]} com ${fs.map((x) => v[x]).join(' e ')}. Quem deve subir é ${v[m]}.`, co, 3)
    troca(v, i, m); ver?.(`Troco ${v[m]} e ${v[i]}.`, { [i]: 'troca', [m]: 'troca' }, 4)
    i = m
  }
}

const heap: Simulador = {
  id: 'heap', nome: 'HeapSort', grupo: 'Ordenação', topico: 'HS',
  resumo: 'Monta um heap e retira a raiz repetidamente.', custo: 'O(n log n) sempre; sem vetor auxiliar',
  campos: [cVetor('6, 17, 2, 19, 1, 9, 10'), { id: 'tipo', rot: 'Heap', tipo: 'opcao', padrao: 'max', opcoes: [['max', 'MaxHeap (ordem crescente)'], ['min', 'MinHeap (ordem decrescente)']] }],
  pseudo: ['para i do último pai até a raiz: desce(i)', 'para fim de n-1 até 1', '  troque v[0] e v[fim];  tamanho = tamanho - 1', '  desce(i): escolha o filho que deve subir', '    se ele vence o pai, troque e continue descendo'],
  gerar(p) {
    const f = new Fita(lerLista(p.v, 15)), v = f.v as Chave[], n = v.length, max = p.tipo !== 'min', c = max ? cmp : (a: Chave, b: Chave) => cmp(b, a)
    const N = max ? 'MaxHeap' : 'MinHeap'
    f.p(`Leio o vetor como árvore: os filhos da posição i (contando de 0) são 2i+1 e 2i+2.`, 0, {}, { heap: n }, 'Início')
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
      f.p(`Construção: desço ${v[i]} (posição ${i}), que tem filhos.`, 0, { [i]: 'foco' }, { heap: n })
      descer(v, i, n, c, (t, m, l) => f.p(t, l, m, { heap: n }))
    }
    f.p(`${N} construído: ${v.join(', ')}. A raiz ${v[0]} é o ${max ? 'maior' : 'menor'} de todos.`, 0, { 0: 'ok' }, { heap: n }, N)
    f.ps[f.ps.length - 1].res = [...v]
    for (let fim = n - 1; fim > 0; fim--) {
      f.p(`Troco a raiz ${v[0]} com o último do heap, ${v[fim]}.`, 2, { [0]: 'troca', [fim]: 'troca' }, { heap: fim + 1 })
      troca(v, 0, fim); f.prontos.add(fim)
      f.p(`${v[fim]} está no lugar definitivo. O heap agora tem ${fim} elemento(s).`, 2, { 0: 'foco' }, { heap: fim }, `Retira ${v[fim]}`)
      descer(v, 0, fim, c, (t, m, l) => f.p(t, l, m, { heap: fim }))
    }
    return f.fim(1, { heap: 0 })
  },
}

const contagem: Simulador = {
  id: 'counting', nome: 'Counting Sort', grupo: 'Ordenação', topico: 'OL',
  resumo: 'Conta quantas vezes cada valor aparece e calcula a posição final sem comparar.', custo: 'O(n + k), com k = maior valor',
  campos: [cVetor('2, 5, 3, 0, 2, 3, 0, 3', 'Inteiros de 0 a 20.')],
  pseudo: ['para i de 0 até k: C[i] = 0', 'para cada A[j]: C[A[j]]++', 'para i de 1 até k: C[i] = C[i] + C[i-1]', 'para j de n até 1', '  B[C[A[j]]] = A[j];  C[A[j]]--'],
  gerar(p) {
    const A = lerNumeros(p.v, 16)
    if (A.some((x) => !Number.isInteger(x) || x < 0 || x > 20)) falha('O Counting Sort precisa de inteiros de 0 a 20 neste simulador.')
    const f = new Fita(A), n = A.length, k = Math.max(...A), C: number[] = Array(k + 1).fill(0), B: (number | null)[] = Array(n).fill(null)
    const ax = (cc: Cores = {}, cb: Cores = {}) => ({ aux: [{ nome: 'C (contagem, índice = valor)', v: [...C], cor: cc }, { nome: 'B (saída, posições de 1 a n)', v: [...B], cor: cb, inicio: 1 }] })
    f.p(`k = ${k}. O vetor C tem uma casa para cada valor de 0 a ${k}, todas com zero.`, 0, {}, ax(), 'Início')
    A.forEach((x, j) => { C[x]++; f.p(`A[${j + 1}] = ${x}: somo 1 em C[${x}].`, 1, { [j]: 'comp' }, ax({ [x]: 'troca' })) })
    f.p('C[i] diz quantos elementos são iguais a i.', 1, {}, ax(), 'Contagem')
    for (let i = 1; i <= k; i++) { C[i] += C[i - 1]; f.p(`C[${i}] recebe C[${i}] + C[${i - 1}] = ${C[i]}.`, 2, {}, ax({ [i]: 'troca', [i - 1]: 'comp' })) }
    f.p('C[i] agora diz quantos elementos são menores ou iguais a i: é a última posição que o valor i ocupa em B.', 2, {}, ax(), 'Acumulado')
    f.ps[f.ps.length - 1].res = [...C]
    for (let j = n - 1; j >= 0; j--) {
      const x = A[j], pos = C[x]; B[pos - 1] = x; C[x]--
      f.p(`A[${j + 1}] = ${x} vai para B[${pos}]. Depois C[${x}] cai para ${C[x]}.${j === n - 1 ? ' Percorrer de trás para a frente mantém a ordem dos iguais (estabilidade).' : ''}`, 4, { [j]: 'comp' }, ax({ [x]: 'troca' }, { [pos - 1]: 'troca' }))
    }
    f.v = B as number[]
    return f.fim(4)
  },
}

const radix: Simulador = {
  id: 'radix', nome: 'Radix Sort', grupo: 'Ordenação', topico: 'OL',
  resumo: 'Ordena dígito a dígito, do menos significativo para o mais significativo.', custo: 'O(d(n + k)), com d dígitos',
  campos: [cVetor('329, 457, 657, 839, 436, 720, 355', 'Inteiros não negativos.')],
  pseudo: ['para cada dígito, das unidades em diante', '  distribua os números pelos valores do dígito', '  recolha na ordem de 0 a 9, sem mudar a ordem interna'],
  gerar(p) {
    const f = new Fita(lerNumeros(p.v, 16)); const v = f.v as number[]
    if (v.some((x) => !Number.isInteger(x) || x < 0 || x > 99999)) falha('Use inteiros não negativos de até 5 dígitos.')
    const d = String(Math.max(...v)).length, nm = ['unidades', 'dezenas', 'centenas', 'milhares', 'dezenas de milhar']
    f.p(`O maior número tem ${d} dígito(s): serão ${d} passada(s).`, 0, {}, {}, 'Início')
    for (let e = 0; e < d; e++) {
      const b: number[][] = Array.from({ length: 10 }, () => []), mk = () => b.map((x, i) => ({ nome: String(i), itens: [...x] }))
      v.forEach((x, i) => { const g = Math.floor(x / 10 ** e) % 10; b[g].push(x); f.p(`Dígito das ${nm[e]} de ${x} é ${g}: vai para a fila ${g}.`, 1, { [i]: 'comp' }, { baldes: mk() }) })
      b.flat().forEach((x, i) => (v[i] = x))
      f.p(`Recolho as filas de 0 a 9. Ordenado pelas ${nm.slice(0, e + 1).join(', ')}: ${v.join(', ')}.`, 2, {}, { baldes: mk() }, nm[e])
      f.ps[f.ps.length - 1].res = [...v]
    }
    return f.fim(0)
  },
}

const balde: Simulador = {
  id: 'bucket', nome: 'Bucket Sort', grupo: 'Ordenação', topico: 'OL',
  resumo: 'Distribui valores de [0, 1) em baldes e ordena cada balde.', custo: 'O(n) esperado com valores uniformes; O(n²) no pior caso',
  campos: [cVetor('0.78, 0.17, 0.39, 0.26, 0.72, 0.94, 0.21, 0.12, 0.23, 0.68', 'Decimais de 0 até antes de 1. Use ponto como separador decimal.')],
  pseudo: ['crie n baldes vazios', 'para cada A[i]: insira A[i] no balde ⌊n · A[i]⌋', 'ordene cada balde por inserção', 'concatene os baldes em ordem'],
  gerar(p) {
    const f = new Fita(lerNumeros(p.v, 16)), v = f.v as number[], n = v.length
    if (v.some((x) => x < 0 || x >= 1)) falha('O Bucket Sort do slide usa valores no intervalo de 0 (inclusive) a 1 (exclusive).')
    const b: number[][] = Array.from({ length: n }, () => []), mk = () => b.map((x, i) => ({ nome: String(i), itens: [...x] }))
    f.p(`Crio ${n} baldes, um para cada fatia do intervalo de 0 a 1.`, 0, {}, { baldes: mk() }, 'Início')
    v.forEach((x, i) => { const g = Math.floor(n * x + 1e-9); b[g].push(x); f.p(`⌊${n} × ${x}⌋ = ${g}: ${x} vai para o balde ${g}.`, 1, { [i]: 'comp' }, { baldes: mk() }) })
    b.forEach((x) => x.sort((a, c) => a - c))
    f.p('Ordeno cada balde por inserção. Eles têm poucos elementos, então isso é rápido.', 2, {}, { baldes: mk() }, 'Baldes ordenados')
    b.flat().forEach((x, i) => (v[i] = x))
    return f.fim(3, { baldes: mk() })
  },
}

export const ordenacao = [bolha, selecao, insercao, shell, merge, quick, heap, contagem, radix, balde]
