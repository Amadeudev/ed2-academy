import { Campo, Chave, Cor, NoB, NoViz, Passo, Simulador, chave, cmp, falha, lerInt, lerOps } from './tipos'

/** Notação de árvore pronta: raiz(esquerda, direita). Cores depois de dois-pontos: 87:P(56:V, 114:P). */
export function lerArvore(s: string): NoViz | null {
  let i = 0; const t = s.replace(/\s+/g, '')
  const no = (): NoViz | null => {
    let k = ''; while (i < t.length && !'(),'.includes(t[i])) k += t[i++]
    if (!k) return null
    const [a, c] = k.split(':'), n: NoViz = { k: chave(a), e: null, d: null }
    if (c) { if (!/^[PV]$/i.test(c)) falha(`Cor "${c}" não reconhecida. Use P (preto) ou V (vermelho).`); n.c = c.toUpperCase() as 'P' | 'V' }
    if (t[i] === '(') { i++; n.e = no(); if (t[i] === ',') { i++; n.d = no() } if (t[i] !== ')') falha('Falta fechar um parêntese na árvore.'); i++ }
    return n
  }
  const r = no(); if (i < t.length) falha('Não entendi a árvore inicial. Exemplo: 30(20(10,),40)')
  let ant: Chave | null = null
  const ord = (n?: NoViz | null) => { if (!n) return; ord(n.e); if (ant !== null && cmp(ant, n.k) >= 0) falha(`A árvore inicial não é de busca: ${ant} e ${n.k} estão fora de ordem.`); ant = n.k; ord(n.d) }
  ord(r); return r
}
const cIni = (ajuda: string): Campo => ({ id: 'ini', rot: 'Árvore de partida (opcional)', tipo: 'texto', padrao: '', ajuda })
const cSub: Campo = { id: 'sub', rot: 'Ao remover nó com dois filhos', tipo: 'opcao', padrao: 'suc', opcoes: [['suc', 'Usar o sucessor (slide)'], ['pred', 'Usar o antecessor']] }

/* ---------- AVL ---------- */
interface A { k: Chave; e: A | null; d: A | null; h: number }
export const alt = (n: A | null) => (n ? n.h : -1)
const fb = (n: A) => alt(n.d) - alt(n.e)
const at = (n: A) => { n.h = 1 + Math.max(alt(n.e), alt(n.d)); return n }

const avl: Simulador = {
  id: 'avl', nome: 'Árvore AVL', grupo: 'Árvores', topico: 'AV',
  resumo: 'Árvore de busca que se corrige com rotações quando um lado fica alto demais.', custo: 'O(log n) para buscar, inserir e remover',
  campos: [{ id: 'ops', rot: 'Operações', tipo: 'ops', padrao: '+30 +20 +10 +25 +40 +22' }, cIni('Ex.: 30(20(7,),45)'), cSub],
  pseudo: ['desça comparando, como em uma árvore de busca', 'insira ou remova o nó', 'suba recalculando FB = altura(direita) − altura(esquerda)', 'se FB = +2: rotação à esquerda (dupla se o filho tem FB −1)', 'se FB = −2: rotação à direita (dupla se o filho tem FB +1)'],
  gerar(p) {
    const ps: Passo[] = []; let raiz: A | null = null, rot = 0
    const de = (n?: NoViz | null): A | null => (n ? at({ k: n.k, e: de(n.e), d: de(n.d), h: 0 }) : null)
    const viz = (n: A | null, m: Record<string, string>): NoViz | null => (n ? { k: n.k, fb: fb(n), m: m[String(n.k)] as Cor, e: viz(n.e, m), d: viz(n.d, m) } : null)
    const put = (txt: string, l: number, m: Record<string, string> = {}, marco?: string) => ps.push({ txt, l, marco, viz: { t: 'arvore', raiz: viz(raiz, m), fb: true } })
    if (p.ini?.trim()) {
      raiz = de(lerArvore(p.ini))
      const ok = (n: A | null): boolean => !n || (Math.abs(fb(n)) < 2 && ok(n.e) && ok(n.d))
      if (!ok(raiz)) falha('A árvore de partida não é AVL: há um nó com fator de balanceamento fora de −1, 0 e 1.')
    }
    put(raiz ? 'Árvore de partida. O número pequeno é o fator de balanceamento: altura da direita menos altura da esquerda.' : 'Árvore vazia.', 0, {}, 'Início')
    const trocaFilho = (pai: A | null, v: A, n: A | null) => { if (!pai) raiz = n; else if (pai.e === v) pai.e = n; else pai.d = n }
    const rotE = (x: A) => { const y = x.d!; x.d = y.e; y.e = x; at(x); at(y); return y }
    const rotD = (x: A) => { const y = x.e!; x.e = y.d; y.d = x; at(x); at(y); return y }
    const sobe = (cam: A[]) => {
      for (let i = cam.length - 1; i >= 0; i--) {
        let n = cam[i]; const pai = i ? cam[i - 1] : null; at(n); const b = fb(n)
        if (Math.abs(b) < 2) { put(`FB de ${n.k} = ${alt(n.d)} − (${alt(n.e)}) = ${b}. Dentro do permitido.`, 2, { [n.k]: 'comp' }); continue }
        const dir = b > 0, f = dir ? n.d! : n.e!, dup = dir ? fb(f) < 0 : fb(f) > 0
        put(`FB de ${n.k} = ${b}: desbalanceado. O filho ${f.k} tem FB ${fb(f)}, ${dup ? 'de sinal contrário: rotação dupla' : 'sem sinal contrário: rotação simples'} à ${dir ? 'esquerda' : 'direita'}.`, dir ? 3 : 4, { [n.k]: 'foco', [f.k]: 'comp' })
        if (dup) {
          const g = dir ? rotD(f) : rotE(f); if (dir) n.d = g; else n.e = g; rot++
          put(`Primeira rotação: ${dir ? 'direita' : 'esquerda'} em ${f.k}. ${g.k} sobe.`, dir ? 3 : 4, { [g.k]: 'troca', [f.k]: 'troca', [n.k]: 'foco' })
        }
        const v = n; n = dir ? rotE(n) : rotD(n); rot++; trocaFilho(pai, v, n)
        put(`${dup ? 'Segunda rotação' : 'Rotação'}: ${dir ? 'esquerda' : 'direita'} em ${v.k}. ${n.k} assume o lugar dele.`, dir ? 3 : 4, { [n.k]: 'troca', [v.k]: 'troca' }, `Rotação em ${v.k}`)
        cam[i] = n
      }
    }
    for (const { op, k } of lerOps(p.ops, 30)) {
      const cam: A[] = []; let n = raiz as A | null
      while (n && cmp(k, n.k) !== 0) { put(`${k} é ${cmp(k, n.k) < 0 ? 'menor' : 'maior'} que ${n.k}: vou para a ${cmp(k, n.k) < 0 ? 'esquerda' : 'direita'}.`, 0, { [n.k]: 'comp' }); cam.push(n); n = cmp(k, n.k) < 0 ? n.e : n.d }
      if (op === '+') {
        if (n) { put(`${k} já está na árvore. Nada muda.`, 1, { [k]: 'foco' }, `Inserir ${k}`); continue }
        const novo: A = { k, e: null, d: null, h: 0 }, pai = cam[cam.length - 1]
        if (!pai) raiz = novo; else if (cmp(k, pai.k) < 0) pai.e = novo; else pai.d = novo
        put(`Insiro ${k} como folha.`, 1, { [k]: 'troca' }, `Inserir ${k}`)
      } else {
        if (!n) { put(`${k} não está na árvore.`, 1, {}, `Remover ${k}`); continue }
        if (n.e && n.d) {
          const alvo = n; cam.push(n); let s: A
          if (p.sub === 'pred') { s = n.e; while (s.d) { cam.push(s); s = s.d } } else { s = n.d; while (s.e) { cam.push(s); s = s.e } }
          put(`${k} tem dois filhos. O ${p.sub === 'pred' ? 'antecessor (maior da esquerda)' : 'sucessor (menor da direita)'} é ${s.k}: ele ocupa o lugar de ${k}.`, 1, { [k]: 'foco', [s.k]: 'comp' })
          trocaFilho(cam[cam.length - 1], s, s.e ?? s.d); alvo.k = s.k
          put(`${s.k} foi para o lugar de ${k}, e a posição antiga dele foi retirada.`, 1, { [s.k]: 'troca' }, `Remover ${k}`)
        } else {
          trocaFilho(cam[cam.length - 1] ?? null, n, n.e ?? n.d)
          put(`Retiro ${k}${n.e || n.d ? ` e ligo o único filho, ${(n.e ?? n.d)!.k}, no lugar` : ', que é folha'}.`, 1, {}, `Remover ${k}`)
        }
      }
      sobe(cam)
    }
    put(`Árvore final, com altura ${alt(raiz)}. Rotações simples feitas: ${rot} (cada dupla conta como duas).`, 2, {}, 'Fim')
    ps[ps.length - 1].res = { raiz: viz(raiz, {}), rot, h: alt(raiz) }
    return ps
  },
}

/* ---------- Rubro-Negra (Cormen, como nos slides) ---------- */
interface R { k: Chave; c: 'V' | 'P'; e: R; d: R; p: R }
const rn: Simulador = {
  id: 'rn', nome: 'Árvore Rubro-Negra', grupo: 'Árvores', topico: 'RN',
  resumo: 'Árvore de busca colorida: as regras de cor limitam a altura.', custo: 'O(log n) para buscar, inserir e remover',
  campos: [{ id: 'ops', rot: 'Operações', tipo: 'ops', padrao: '+11 +2 +14 +1 +7 +15 +5 +8 +4' }, cIni('Com cores: 87:P(56:V(40:P,68:P),114:P)'), cSub],
  pseudo: ['insira como em árvore de busca, com cor vermelha', 'caso 1: tio vermelho → recolore pai, tio e avô; sobe', 'caso 2: tio preto, joelho → rotaciona o pai e vira caso 3', 'caso 3: tio preto, linha → recolore e rotaciona o avô', 'a raiz sempre termina preta', 'remova; se o nó retirado era preto, corrija a partir de x', 'caso 1: irmão vermelho → recolore e rotaciona o pai', 'caso 2: irmão preto com filhos pretos → irmão fica vermelho; sobe', 'caso 3: só o sobrinho de dentro é vermelho → rotaciona o irmão', 'caso 4: sobrinho de fora vermelho → recolore e rotaciona o pai'],
  gerar(p) {
    const N = { c: 'P' } as R; N.e = N.d = N.p = N
    let raiz: R = N; const ps: Passo[] = []
    const viz = (n: R, m: Record<string, string>): NoViz | null => (n === N ? null : { k: n.k, c: n.c, m: m[String(n.k)] as Cor, e: viz(n.e, m), d: viz(n.d, m) })
    const put = (txt: string, l: number, m: Record<string, string> = {}, marco?: string) => ps.push({ txt, l, marco, viz: { t: 'arvore', raiz: viz(raiz, m), rn: true } })
    const de = (n: NoViz | null | undefined, pai: R): R => { if (!n) return N; if (!n.c) falha(`Falta a cor do nó ${n.k}. Use ${n.k}:P ou ${n.k}:V.`); const r = { k: n.k, c: n.c, p: pai } as R; r.e = de(n.e, r); r.d = de(n.d, r); return r }
    if (p.ini?.trim()) {
      raiz = de(lerArvore(p.ini), N)
      if (raiz.c === 'V') falha('A raiz da árvore de partida precisa ser preta.')
      const bh = (n: R): number => { if (n === N) return 1; if (n.c === 'V' && (n.e.c === 'V' || n.d.c === 'V')) falha(`O nó vermelho ${n.k} tem filho vermelho.`); const a = bh(n.e), b = bh(n.d); if (a !== b) falha(`Os caminhos abaixo de ${n.k} têm quantidades diferentes de nós pretos.`); return a + (n.c === 'P' ? 1 : 0) }
      bh(raiz)
    }
    put(raiz === N ? 'Árvore vazia.' : 'Árvore de partida.', 0, {}, 'Início')
    const rotE = (x: R) => { const y = x.d; x.d = y.e; if (y.e !== N) y.e.p = x; y.p = x.p; if (x.p === N) raiz = y; else if (x === x.p.e) x.p.e = y; else x.p.d = y; y.e = x; x.p = y }
    const rotD = (x: R) => { const y = x.e; x.e = y.d; if (y.d !== N) y.d.p = x; y.p = x.p; if (x.p === N) raiz = y; else if (x === x.p.d) x.p.d = y; else x.p.e = y; y.d = x; x.p = y }
    const cr = (c: 'V' | 'P') => (c === 'V' ? 'vermelho' : 'preto')
    for (const { op, k } of lerOps(p.ops, 30)) {
      let y: R = N, x: R = raiz
      while (x !== N && cmp(k, x.k) !== 0) { put(`${k} é ${cmp(k, x.k) < 0 ? 'menor' : 'maior'} que ${x.k}: vou para a ${cmp(k, x.k) < 0 ? 'esquerda' : 'direita'}.`, op === '+' ? 0 : 5, { [x.k]: 'comp' }); y = x; x = cmp(k, x.k) < 0 ? x.e : x.d }
      if (op === '+') {
        if (x !== N) { put(`${k} já está na árvore. Nada muda.`, 0, { [k]: 'foco' }, `Inserir ${k}`); continue }
        let z = { k, c: 'V', e: N, d: N, p: y } as R
        if (y === N) raiz = z; else if (cmp(k, y.k) < 0) y.e = z; else y.d = z
        put(`Insiro ${k} vermelho. ${y === N ? 'Ele é a raiz.' : y.c === 'P' ? `O pai ${y.k} é preto: nenhuma regra foi quebrada.` : `O pai ${y.k} também é vermelho: a regra foi quebrada.`}`, 0, { [k]: 'troca' }, `Inserir ${k}`)
        while (z.p.c === 'V') {
          const esq = z.p === z.p.p.e, tio = esq ? z.p.p.d : z.p.p.e, av = z.p.p
          if (tio.c === 'V') {
            z.p.c = 'P'; tio.c = 'P'; av.c = 'V'
            put(`Caso 1: o tio ${tio.k} é vermelho. ${z.p.k} e ${tio.k} ficam pretos e o avô ${av.k} fica vermelho. Continuo a partir de ${av.k}.`, 1, { [z.k]: 'foco', [z.p.k]: 'troca', [tio.k]: 'troca', [av.k]: 'troca' }, 'Caso 1'); z = av
          } else {
            const T = tio === N ? 'o tio é nulo, e nulo conta como preto' : `o tio ${tio.k} é preto`
            if (z === (esq ? z.p.d : z.p.e)) {
              const f = z.k; z = z.p; esq ? rotE(z) : rotD(z)
              put(`Caso 2: ${T}, e ${f} forma um joelho com o pai e o avô. Rotação à ${esq ? 'esquerda' : 'direita'} em ${z.k} para alinhar.`, 2, { [f]: 'troca', [z.k]: 'troca' }, 'Caso 2')
            }
            const pk = z.p.k; z.p.c = 'P'; av.c = 'V'; esq ? rotD(av) : rotE(av)
            put(`Caso 3: ${T} e os três estão em linha. ${pk} fica preto, ${av.k} fica vermelho, e faço rotação à ${esq ? 'direita' : 'esquerda'} em ${av.k}.`, 3, { [pk]: 'troca', [av.k]: 'troca' }, 'Caso 3')
          }
        }
        if (raiz.c === 'V') { raiz.c = 'P'; put(`A raiz ${raiz.k} precisa ser preta: recoloro.`, 4, { [raiz.k]: 'troca' }) }
        continue
      }
      if (x === N) { put(`${k} não está na árvore.`, 5, {}, `Remover ${k}`); continue }
      const z = x; let yy = z
      if (z.e !== N && z.d !== N) {
        if (p.sub === 'pred') { yy = z.e; while (yy.d !== N) yy = yy.d } else { yy = z.d; while (yy.e !== N) yy = yy.e }
        put(`${k} tem dois filhos. O ${p.sub === 'pred' ? 'antecessor' : 'sucessor'} é ${yy.k}: a chave dele vai para o lugar de ${k}, que mantém a cor ${cr(z.c)}. Quem sai de fato é o nó onde ${yy.k} estava.`, 5, { [k]: 'foco', [yy.k]: 'comp' })
      }
      let w = yy.e !== N ? yy.e : yy.d
      w.p = yy.p; if (yy.p === N) raiz = w; else if (yy === yy.p.e) yy.p.e = w; else yy.p.d = w
      const sai = yy.c; if (yy !== z) z.k = yy.k
      put(`Retirado um nó ${cr(sai)}. ${sai === 'V' ? 'Nenhum caminho perdeu nó preto: não há o que corrigir.' : `O caminho por onde ele passava perdeu um nó preto${w === N ? '; x é o nulo que ficou no lugar' : `; x é ${w.k}`}.`}`, 5, w !== N ? { [w.k]: 'foco' } : {}, `Remover ${k}`)
      if (sai === 'P') {
        while (w !== raiz && w.c === 'P') {
          const esq = w === w.p.e, nx = w === N ? 'x (nulo)' : `x = ${w.k}`; let s = esq ? w.p.d : w.p.e; const pai = w.p
          if (s.c === 'V') { s.c = 'P'; pai.c = 'V'; esq ? rotE(pai) : rotD(pai); put(`Caso 1: o irmão ${s.k} de ${nx} é vermelho. ${s.k} fica preto, ${pai.k} fica vermelho, e faço rotação à ${esq ? 'esquerda' : 'direita'} em ${pai.k}.`, 6, { [s.k]: 'troca', [pai.k]: 'troca' }, 'Caso 1'); s = esq ? pai.d : pai.e }
          const den = () => (esq ? s.e : s.d), fora = () => (esq ? s.d : s.e)
          if (den().c === 'P' && fora().c === 'P') { s.c = 'V'; w = pai; put(`Caso 2: o irmão ${s.k} é preto e não tem filho vermelho. ${s.k} fica vermelho e o problema sobe para ${pai.k}${pai.c === 'V' ? ', que é vermelho e será pintado de preto' : ''}.`, 7, { [s.k]: 'troca', [pai.k]: 'foco' }, 'Caso 2') }
          else {
            if (fora().c === 'P') { const d = den(), sk = s.k; d.c = 'P'; s.c = 'V'; esq ? rotD(s) : rotE(s); s = esq ? pai.d : pai.e; put(`Caso 3: só o sobrinho de dentro, ${d.k}, é vermelho. Troco as cores e faço rotação à ${esq ? 'direita' : 'esquerda'} em ${sk}.`, 8, { [d.k]: 'troca', [sk]: 'troca' }, 'Caso 3') }
            const fo = fora(); s.c = pai.c; pai.c = 'P'; fo.c = 'P'; esq ? rotE(pai) : rotD(pai)
            put(`Caso 4: o sobrinho de fora, ${fo.k}, é vermelho. ${s.k} herda a cor de ${pai.k}; ${pai.k} e ${fo.k} ficam pretos; rotação à ${esq ? 'esquerda' : 'direita'} em ${pai.k}. Resolvido.`, 9, { [s.k]: 'troca', [pai.k]: 'troca', [fo.k]: 'troca' }, 'Caso 4'); w = raiz
          }
        }
        if (w !== N && w.c === 'V') { w.c = 'P'; put(`Pinto ${w.k} de preto e devolvo o nó preto que faltava.`, 9, { [w.k]: 'troca' }) }
        w.c = 'P'
      }
      N.p = N
    }
    let bh = 0; for (let n = raiz; n !== N; n = n.e) if (n.c === 'P') bh++
    put(`Árvore final. Todo caminho da raiz até um nulo tem ${bh} nó(s) preto(s).`, 4, {}, 'Fim')
    ps[ps.length - 1].res = { raiz: viz(raiz, {}), bh }
    return ps
  },
}

/* ---------- Árvore B ---------- */
/** Notação: chaves separadas por vírgula, filhos entre parênteses separados por ponto e vírgula: 30(10,20;40,50). */
export function lerArvoreB(s: string): NoB {
  let i = 0; const t = s.replace(/\s+/g, '')
  const no = (): NoB => {
    let k = ''; while (i < t.length && !'(;)'.includes(t[i])) k += t[i++]
    const n: NoB = { ks: k.split(',').filter(Boolean).map(chave), f: [] }
    if (!n.ks.length) falha('Há um nó sem chaves na árvore de partida.')
    if (t[i] === '(') { do { i++; n.f.push(no()) } while (t[i] === ';'); if (t[i] !== ')') falha('Falta fechar um parêntese.'); i++; if (n.f.length !== n.ks.length + 1) falha(`O nó ${n.ks.join(', ')} precisa ter ${n.ks.length + 1} filhos.`) }
    return n
  }
  const r = no(); if (i < t.length) falha('Não entendi a árvore de partida. Exemplo: 30(10,20;40,50)'); return r
}
const copiaB = (n: NoB, m: Map<NoB, Cor>): NoB => ({ ks: [...n.ks], f: n.f.map((x) => copiaB(x, m)), m: m.get(n) })
const nm = (n: NoB) => `[${n.ks.join(' | ')}]`

const arvb: Simulador = {
  id: 'b', nome: 'Árvore B', grupo: 'Árvores', topico: 'AB',
  resumo: 'Árvore de nós largos: cada nó guarda várias chaves e todas as folhas ficam no mesmo nível.', custo: 'O(log n) acessos; base do logaritmo = grau',
  campos: [
    { id: 'ops', rot: 'Operações', tipo: 'ops', padrao: '+10 +20 +5 +6 +12 +30 +7 +17' },
    { id: 'modo', rot: 'Como o grau é dado', tipo: 'opcao', padrao: 'm', opcoes: [['m', 'Ordem m: no máximo m filhos; divide quando estoura'], ['t', 'Grau mínimo t (slide): de t−1 a 2t−1 chaves; divide ao descer']] },
    { id: 'g', rot: 'Valor de m ou t', tipo: 'texto', padrao: '4', ajuda: 'm de 3 a 7, ou t de 2 a 4.' },
    { id: 'ini', rot: 'Árvore de partida (opcional)', tipo: 'texto', padrao: '', ajuda: 'Ex.: 30(10,20;40,50)' },
    { id: 'med', rot: 'Mediana quando há número par de chaves', tipo: 'opcao', padrao: 'e', opcoes: [['e', 'A da esquerda'], ['d', 'A da direita']] },
    cSub,
  ],
  pseudo: ['desça até a folha comparando com as chaves do nó', 'nó cheio: a mediana sobe e o nó se divide em dois', 'insira a chave na folha, em ordem', 'remoção em nó interno: troque pela vizinha e remova na folha', 'nó abaixo do mínimo: pegue emprestado de um irmão', 'irmãos no mínimo: junte os dois nós com a chave do pai'],
  gerar(p) {
    const T = p.modo === 't', g = lerInt(p.g, T ? 'O grau mínimo t' : 'A ordem m', T ? 2 : 3, T ? 4 : 7)
    const max = T ? 2 * g - 1 : g - 1, min = T ? g - 1 : Math.ceil(g / 2) - 1
    let raiz: NoB | null = p.ini?.trim() ? lerArvoreB(p.ini) : null; const ps: Passo[] = []; let divs = 0
    if (raiz) {
      const prof = new Set<number>(), v: Chave[] = []
      const an = (n: NoB, d: number) => { if (n.ks.length > max || (n !== raiz && n.ks.length < min)) falha(`O nó ${nm(n)} tem ${n.ks.length} chave(s), mas o permitido aqui é de ${min} a ${max}. Confira o valor de ${T ? 't' : 'm'}.`); if (!n.f.length) { prof.add(d); v.push(...n.ks) } else n.f.forEach((x, i) => { an(x, d + 1); if (i < n.ks.length) v.push(n.ks[i]) }) }
      an(raiz, 0); if (prof.size > 1) falha('As folhas da árvore de partida não estão no mesmo nível.')
      if (v.some((x, i) => i && cmp(v[i - 1], x) >= 0)) falha('As chaves da árvore de partida estão fora de ordem.')
    }
    const put = (txt: string, l: number, m: [NoB, Cor][] = [], marco?: string) => ps.push({ txt, l, marco, viz: { t: 'arvoreB', raiz: raiz && copiaB(raiz, new Map(m)) } })
    put(`${T ? `Grau mínimo t = ${g}` : `Ordem m = ${g}`}: cada nó guarda no máximo ${max} chave(s) e, fora a raiz, no mínimo ${min}.`, 0, [], 'Início')
    const idx = (n: NoB, k: Chave) => { let i = 0; while (i < n.ks.length && cmp(k, n.ks[i]) > 0) i++; return i }
    /** Divide o filho i de pai. */
    const dividir = (pai: NoB, i: number) => {
      const y = pai.f[i], q = y.ks.length, md = q % 2 ? (q - 1) / 2 : p.med === 'd' ? q / 2 : q / 2 - 1, cheio = nm(y), up = y.ks[md]
      const z: NoB = { ks: y.ks.splice(md + 1), f: y.f.splice(md + 1) }; y.ks.pop()
      pai.ks.splice(i, 0, up); pai.f.splice(i + 1, 0, z); divs++
      put(`Divido ${cheio}: a mediana ${up} sobe${pai.ks.length === 1 ? ' e forma uma nova raiz' : ''}. Ficam ${nm(y)} e ${nm(z)}.`, 1, [[y, 'troca'], [z, 'troca'], [pai, 'foco']], `Divisão: ${up}`)
    }
    const inserir = (k: Chave) => {
      if (!raiz) { raiz = { ks: [k], f: [] }; put(`${k} forma a raiz.`, 2, [[raiz, 'troca']], `Inserir ${k}`); return }
      { let n: NoB | undefined = raiz; while (n) { const i = idx(n, k); if (n.ks[i] === k) { put(`${k} já está na árvore. Nada muda.`, 0, [[n, 'foco']], `Inserir ${k}`); return } n = n.f[i] } }
      if (T && raiz.ks.length === max) { put(`A raiz ${nm(raiz)} está cheia: divido antes de descer.`, 1, [[raiz, 'foco']]); raiz = { ks: [], f: [raiz] }; dividir(raiz, 0) }
      const cam: { n: NoB; i: number }[] = []; let n = raiz
      while (n.f.length) {
        let i = idx(n, k); put(`Procuro o intervalo de ${k} em ${nm(n)}: desço pelo filho ${i + 1}.`, 0, [[n, 'comp']])
        if (T && n.f[i].ks.length === max) { put(`O filho ${nm(n.f[i])} está cheio: divido antes de entrar nele.`, 1, [[n.f[i], 'foco']]); dividir(n, i); i = idx(n, k) }
        cam.push({ n, i }); n = n.f[i]
      }
      n.ks.splice(idx(n, k), 0, k); put(`Insiro ${k} na folha: ${nm(n)}.${n.ks.length > max ? ` Passou do máximo de ${max}.` : ''}`, 2, [[n, n.ks.length > max ? 'foco' : 'troca']], `Inserir ${k}`)
      while (n.ks.length > max) {
        const c = cam.pop(); if (c) { dividir(c.n, c.i); n = c.n } else { raiz = { ks: [], f: [n] }; dividir(raiz, 0); n = raiz }
        if (n.ks.length > max) put(`${nm(n)} também passou do máximo: a divisão continua para cima.`, 1, [[n, 'foco']])
      }
    }
    const juntar = (pai: NoB, i: number) => {
      const a = pai.f[i], b = pai.f[i + 1], s = pai.ks[i], ta = nm(a) === '[]' ? '[vazio]' : nm(a), tb = nm(b) === '[]' ? '[vazio]' : nm(b)
      a.ks.push(s, ...b.ks); a.f.push(...b.f); pai.ks.splice(i, 1); pai.f.splice(i + 1, 1)
      put(`Junto ${ta} e ${tb} com a chave ${s}, que desce do pai: ${nm(a)}.`, 5, [[a, 'troca'], [pai, 'foco']], 'Junção'); return a
    }
    const emprestar = (pai: NoB, i: number, esq: boolean) => {
      const x = pai.f[i], b = pai.f[esq ? i - 1 : i + 1], s = esq ? i - 1 : i, desce = pai.ks[s]
      if (esq) { x.ks.unshift(desce); pai.ks[s] = b.ks.pop()!; if (b.f.length) x.f.unshift(b.f.pop()!) } else { x.ks.push(desce); pai.ks[s] = b.ks.shift()!; if (b.f.length) x.f.push(b.f.shift()!) }
      put(`O irmão da ${esq ? 'esquerda' : 'direita'} tem chave sobrando: ${pai.ks[s]} sobe para o pai e ${desce} desce para o nó.`, 4, [[x, 'troca'], [b, 'comp'], [pai, 'foco']], 'Empréstimo')
    }
    const encolhe = () => { if (raiz && !raiz.ks.length) { raiz = raiz.f[0] ?? null; put(raiz ? 'A raiz ficou vazia: o filho dela vira a nova raiz, e a árvore perde um nível.' : 'A árvore ficou vazia.', 5, raiz ? [[raiz, 'troca']] : []) } }
    const ext = (n: NoB, maior: boolean): Chave => { while (n.f.length) n = maior ? n.f[n.f.length - 1] : n.f[0]; return maior ? n.ks[n.ks.length - 1] : n.ks[0] }
    /** Remoção descendente do Cormen, a mesma dos slides 35 a 45 da aula 14. */
    const remT = (n: NoB, k: Chave) => {
      const i = idx(n, k), aqui = n.ks[i] === k
      if (!n.f.length) { if (aqui) { n.ks.splice(i, 1); put(`Caso 1: ${k} está em uma folha. Retiro ${k}.`, 3, [[n, 'troca']]) } return }
      if (aqui) {
        const y = n.f[i], z = n.f[i + 1]
        if (y.ks.length >= g) { const q = ext(y, true); put(`Caso 2a: o filho antes de ${k} tem pelo menos ${g} chaves. Troco ${k} pelo antecessor ${q}.`, 3, [[n, 'foco'], [y, 'comp']]); n.ks[i] = q; remT(y, q) }
        else if (z.ks.length >= g) { const q = ext(z, false); put(`Caso 2b: o filho depois de ${k} tem pelo menos ${g} chaves. Troco ${k} pelo sucessor ${q}.`, 3, [[n, 'foco'], [z, 'comp']]); n.ks[i] = q; remT(z, q) }
        else { put(`Caso 2c: os dois filhos em volta de ${k} têm só ${g - 1} chave(s).`, 5, [[n, 'foco'], [y, 'comp'], [z, 'comp']]); remT(juntar(n, i), k) }
        return
      }
      let c = n.f[i]; put(`${k} não está em ${nm(n)}: desço pelo filho ${i + 1}.`, 0, [[n, 'comp']])
      if (c.ks.length < g) {
        if (i > 0 && n.f[i - 1].ks.length >= g) { put(`Caso 3a: ${nm(c)} tem só ${g - 1} chave(s). Reforço antes de descer.`, 4, [[c, 'foco']]); emprestar(n, i, true) }
        else if (i < n.ks.length && n.f[i + 1].ks.length >= g) { put(`Caso 3a: ${nm(c)} tem só ${g - 1} chave(s). Reforço antes de descer.`, 4, [[c, 'foco']]); emprestar(n, i, false) }
        else { put(`Caso 3b: ${nm(c)} e os irmãos têm só ${g - 1} chave(s).`, 5, [[c, 'foco']]); c = juntar(n, i < n.ks.length ? i : i - 1) }
      }
      remT(c, k)
    }
    /** Remoção com correção de baixo para cima, usual quando a árvore é dada por ordem m. */
    const remM = (k: Chave) => {
      const cam: { n: NoB; i: number }[] = []; let n = raiz!, i = idx(n, k)
      while (n.ks[i] !== k) { put(`${k} não está em ${nm(n)}: desço pelo filho ${i + 1}.`, 0, [[n, 'comp']]); cam.push({ n, i }); n = n.f[i]; i = idx(n, k) }
      if (n.f.length) {
        const pred = p.sub === 'pred', alvo = n, j = i, q = ext(n.f[pred ? i : i + 1], pred)
        put(`${k} está em um nó interno. Troco pelo ${pred ? 'antecessor' : 'sucessor'}, ${q}, que está em uma folha.`, 3, [[n, 'foco']])
        cam.push({ n, i: pred ? i : i + 1 }); n = n.f[pred ? i : i + 1]
        while (n.f.length) { const x = pred ? n.f.length - 1 : 0; cam.push({ n, i: x }); n = n.f[x] }
        alvo.ks[j] = q; n.ks.splice(pred ? n.ks.length - 1 : 0, 1)
        put(`${q} ocupa o lugar de ${k} e sai da folha.`, 3, [[alvo, 'troca'], [n, 'troca']])
      } else { n.ks.splice(i, 1); put(`Retiro ${k} da folha.${n !== raiz && n.ks.length < min ? ` Ela ficou abaixo do mínimo de ${min}.` : ''}`, 3, [[n, 'troca']]) }
      while (n.ks.length < min && cam.length) {
        const c = cam.pop()!, e = c.n.f[c.i - 1], d = c.n.f[c.i + 1]
        if (e && e.ks.length > min) { emprestar(c.n, c.i, true); return }
        if (d && d.ks.length > min) { emprestar(c.n, c.i, false); return }
        juntar(c.n, e ? c.i - 1 : c.i); n = c.n
      }
    }
    for (const { op, k } of lerOps(p.ops, 40)) {
      if (op === '+') { inserir(k); continue }
      let n: NoB | undefined | null = raiz; while (n) { const i = idx(n, k); if (n.ks[i] === k) break; n = n.f[i] }
      if (!n) { put(`${k} não está na árvore.`, 3, [], `Remover ${k}`); continue }
      put(`Vou remover ${k}.`, 3, [[n, 'foco']], `Remover ${k}`)
      if (T) remT(raiz!, k); else remM(k)
      encolhe()
    }
    put(`Árvore final. Divisões feitas: ${divs}.`, 0, [], 'Fim')
    ps[ps.length - 1].res = { raiz: raiz && copiaB(raiz, new Map()), divs, min, max }
    return ps
  },
}
export const arvores = [avl, rn, arvb]
