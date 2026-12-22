import { Cores, Passo, Simulador, falha, lerInt, lerOps } from './tipos'

const mod = (a: number, m: number) => ((a % m) + m) % m
export type Metodo = 'linear' | 'quadratica' | 'duplo' | 'separado' | 'interior'
/** Lê uma expressão como "7 - (k mod 7)" sem usar eval. Aceita k, m, números, + - * mod % e parênteses. */
export function formula(txt: string, nome = 'A função') {
  const tk = txt.toLowerCase().replace(/−/g, '-').match(/mod|[km]|\d+|[()+\-*%]/g) ?? []
  if (!tk.length || tk.join('') !== txt.toLowerCase().replace(/−/g, '-').replace(/\s+/g, '')) falha(`${nome} só pode usar k, m, números, +, -, *, mod e parênteses. Exemplo: 7 - (k mod 7)`)
  return (k: number, m: number): number => {
    let i = 0
    const ruim = () => falha(`Não entendi a expressão "${txt}". Exemplo: 7 - (k mod 7)`)
    const at = (): number => { const t = tk[i++]; if (t === '(') { const v = so(); if (tk[i++] !== ')') ruim(); return v } if (t === 'k') return k; if (t === 'm') return m; if (/^\d+$/.test(t ?? '')) return Number(t); ruim(); return 0 }
    const pr = (): number => { let v = at(); for (;;) { const t = tk[i]; if (t === '*') { i++; v *= at() } else if (t === 'mod' || t === '%') { i++; const d = at(); if (!d) falha('Não dá para calcular o resto de uma divisão por zero.'); v = mod(v, d) } else if (t === '(' || t === 'k' || t === 'm') v *= at(); else return v } }
    const so = (): number => { let v = pr(); while (tk[i] === '+' || tk[i] === '-') v = tk[i++] === '+' ? v + pr() : v - pr(); return v }
    const r = so(); if (i < tk.length) ruim(); return r
  }
}

const hash: Simulador = {
  id: 'hash', nome: 'Tabela Hash', grupo: 'Hashing', topico: 'HA',
  resumo: 'Calcula o endereço da chave e trata as colisões.', custo: 'O(1) em média com fator de carga baixo; O(n) no pior caso',
  campos: [
    { id: 'ops', rot: 'Operações', tipo: 'ops', padrao: '+12 +20 +28 +36' },
    { id: 'm', rot: 'Tamanho m', tipo: 'texto', padrao: '8', ajuda: 'De 2 a 23 posições.' },
    { id: 'met', rot: 'Colisões', tipo: 'opcao', padrao: 'linear', opcoes: [['linear', 'Tentativa linear'], ['quadratica', 'Tentativa quadrática (slide)'], ['quad2', 'Tentativa quadrática (h + i²)'], ['duplo', 'Hash duplo'], ['separado', 'Encadeamento separado'], ['interior', 'Encadeamento interior']] },
    { id: 'h2', rot: 'Segunda função (só no hash duplo)', tipo: 'texto', padrao: '7 - (k mod 7)', ajuda: 'Use k, m, números, + - * mod e parênteses.' },
    { id: 'h1', rot: 'Função hash primária', tipo: 'texto', padrao: 'k mod m' },
    { id: 'zona', rot: 'Endereços-base (só no encadeamento interior)', tipo: 'texto', padrao: '4', ajuda: 'Tamanho p da zona principal. O resto guarda sinônimos.' },
  ],
  pseudo: ['h = k mod m', 'enquanto a posição estiver ocupada', '  calcule a próxima posição do método', 'grave a chave na posição livre', 'remoção: ache a chave e marque a posição como REMOVIDA'],
  gerar(p) {
    const m = lerInt(p.m, 'O tamanho m', 2, 23), met = p.met || 'linear', ops = lerOps(p.ops, 30)
    if (ops.some((o) => typeof o.k !== 'number' || !Number.isInteger(o.k) || o.k < 0)) falha('Use chaves inteiras não negativas.')
    const r = met === 'interior' ? lerInt(p.zona, 'A zona de endereços-base', 1, m - 1) : 1, H1 = formula(p.h1, 'A função primária'), H2 = met === 'duplo' ? formula(p.h2, 'A segunda função') : () => 1
    const hp = (k: number) => mod(H1(k, m), m), f1 = p.h1.trim(), tx1 = (k: number) => (f1 === 'k mod m' ? `${k} mod ${m}` : f1.replace(/\bk\b/g, String(k)))
    const tab: (number | null)[] = Array(m).fill(null), rem = new Set<number>(), listas: number[][] = Array.from({ length: m }, () => []), prox: (number | null)[] = Array(m).fill(null)
    const ps: Passo[] = []; let total = 0
    const put = (txt: string, l: number, cor: Cores = {}, conta = '', marco?: string) =>
      ps.push({ txt, l, marco, viz: { t: 'hash', tab: [...tab], rem: [...rem], cor, conta, ...(met === 'separado' ? { listas: listas.map((x) => [...x]) } : {}), ...(met === 'interior' ? { prox: [...prox], base: r } : {}) } })
    put(met === 'interior' ? `Tabela com m = ${m}: posições 0 a ${r - 1} são endereços-base e ${r} a ${m - 1} guardam os sinônimos.` : `Tabela vazia com ${m} posições, numeradas de 0 a ${m - 1}.`, 0, {}, '', 'Início')
    const pos = (k: number, i: number, ant: number) => {
      const h = hp(k)
      if (met === 'linear') return { q: mod(h + i, m), t: `(${h} + ${i}) mod ${m}` }
      if (met === 'quadratica') return { q: i ? mod(ant + i, m) : h, t: `(${ant} + ${i}) mod ${m}` }
      if (met === 'quad2') return { q: mod(h + i * i, m), t: `(${h} + ${i}²) mod ${m}` }
      const s = H2(k, m); return { q: mod(h + i * s, m), t: `(${h} + ${i} × ${s}) mod ${m}` }
    }
    for (const { op, k: K } of ops) {
      const k = K as number, h = met === 'interior' ? mod(k, r) : hp(k), base = `h(${k}) = ${met === 'interior' ? `${k} mod ${r}` : tx1(k)} = ${h}`
      const rot = op === '+' ? `Inserir ${k}` : `Remover ${k}`
      if (met === 'separado') {
        put(`${base}.`, 0, { [h]: 'comp' }, base)
        if (op === '+') {
          if (listas[h].includes(k)) { put(`${k} já está na lista da posição ${h}.`, 1, { [h]: 'foco' }, base, rot); continue }
          const c = listas[h].length; total += c ? 1 : 0; listas[h].unshift(k)
          put(`${c ? `Colisão com ${listas[h].slice(1).join(', ')}. ` : ''}Insiro ${k} no início da lista da posição ${h}.`, 3, { [h]: 'troca' }, base, rot)
        } else {
          const i = listas[h].indexOf(k); if (i >= 0) listas[h].splice(i, 1)
          put(i >= 0 ? `Encontro ${k} na lista da posição ${h} e retiro. Nenhuma marca especial é necessária.` : `${k} não está na lista da posição ${h}.`, 4, { [h]: i >= 0 ? 'troca' : 'foco' }, base, rot)
        }
        continue
      }
      if (met === 'interior') {
        put(`${base}.`, 0, { [h]: 'comp' }, base)
        let a: number | null = h, u = h
        while (a !== null && tab[a] !== k && (tab[a] !== null || rem.has(a))) { u = a; a = prox[a] }
        if (op === '-') {
          if (a !== null && tab[a] === k) { tab[a] = null; rem.add(a); put(`Encontro ${k} na posição ${a} e marco como removida. O encadeamento continua valendo.`, 4, { [a]: 'troca' }, base, rot) }
          else put(`${k} não está na tabela.`, 4, { [h]: 'foco' }, base, rot)
          continue
        }
        if (a !== null && tab[a] === k) { put(`${k} já está na posição ${a}.`, 1, { [a]: 'foco' }, base, rot); continue }
        if (tab[h] === null) { tab[h] = k; rem.delete(h); put(`Posição ${h} livre: gravo ${k}.`, 3, { [h]: 'troca' }, base, rot); continue }
        let s = -1; for (let i = r; i < m; i++) if (tab[i] === null && !rem.has(i)) { s = i; break }
        total++
        if (s < 0) { put(`Colisão na posição ${h}, e a zona de sinônimos está cheia: ${k} não pode ser inserida.`, 2, { [h]: 'foco' }, base, rot); continue }
        tab[s] = k; prox[u] = s
        put(`Colisão na posição ${h}. Gravo ${k} na primeira posição livre da zona de sinônimos (${s}) e ligo ${u} → ${s}.`, 3, { [h]: 'foco', [s]: 'troca' }, base, rot)
        continue
      }
      let q = hp(k), ant = q, fim = false
      if (met === 'duplo') put(`${base}. O passo, se houver colisão, é h2(${k}) = ${p.h2.trim().replace(/\bk\b/g, String(k)).replace(/\bm\b/g, String(m))} = ${H2(k, m)}.${mod(H2(k, m), m) === 0 ? ' Passo zero: a tentativa nunca sai do lugar.' : ''}`, 0, { [q]: 'comp' }, base)
      const vis: Cores = {}
      for (let i = 0; i < m; i++) {
        const c = pos(k, i, ant); q = c.q; ant = q
        const ct = i ? `${c.t} = ${q}` : base
        if (tab[q] === k) {
          if (op === '-') { tab[q] = null; rem.add(q); put(`Encontro ${k} na posição ${q}. Marco a posição como REMOVIDA, para as buscas seguintes não pararem aqui.`, 4, { [q]: 'troca' }, ct, rot) }
          else put(`${k} já está na posição ${q}.`, 1, { [q]: 'foco' }, ct, rot)
          fim = true; break
        }
        if (tab[q] === null) {
          if (op === '-') {
            if (rem.has(q)) { vis[q] = 'fraco'; put(`Posição ${q} está marcada como removida: continuo procurando.`, 1, { ...vis }, ct); continue }
            put(`Posição ${q} vazia: ${k} não está na tabela.`, 4, { [q]: 'foco' }, ct, rot); fim = true; break
          }
          tab[q] = k; rem.delete(q)
          put(`${i ? `Tentativa ${i}: ` : ''}posição ${q} livre. Gravo ${k}.`, 3, { ...vis, [q]: 'troca' }, ct, rot); fim = true; break
        }
        if (op === '+') total++
        vis[q] = 'foco'
        put(`Posição ${q} ocupada por ${tab[q]}${op === '+' ? ': colisão' : ', que não é a procurada'}.`, 1, { ...vis }, ct)
      }
      if (!fim) put(`Depois de ${m} tentativas, ${op === '+' ? `nenhuma posição livre foi alcançada: ${k} não pode ser inserida` : `${k} não foi encontrada`}.`, 2, vis, '', rot)
    }
    const n = met === 'separado' ? listas.flat().length : tab.filter((x) => x !== null).length
    put(`Tabela final: ${n} chave(s) em ${m} posições. Fator de carga α = ${n}/${m} = ${(n / m).toFixed(2).replace('.', ',')}. Colisões nas inserções: ${total}.`, 3, {}, '', 'Fim')
    ps[ps.length - 1].res = met === 'separado' ? listas : [...tab]
    return ps
  },
}
export const hashing: Simulador[] = [hash]
