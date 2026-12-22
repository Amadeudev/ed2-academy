import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { D, NIVEL, QPorId, Questao, modDoTopico, pdf } from '../nucleo/dados'
import { avisar, mudar, registrar, useEstado } from '../nucleo/estado'
import { SITE } from '../nucleo/site'
import { situacaoQ } from '../nucleo/progresso'
import { temGerador } from '../nucleo/geradores'
import { Treino } from '../componentes/Exercicio'
import { Enunciado, Etiquetas, Objetiva, Resolucao, completa, gabarito, notaObj } from '../componentes/Prova'
import Anotar from '../componentes/Anotar'
import { Icone, LinkPdf, Titulo, Vazio } from '../componentes/ui'

const SIT = { validada: 'Validada por você', elaborada: 'Resolução elaborada', pendente: 'Pendente' } as const
const semAcento = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
export function filtrar(q: URLSearchParams, e: ReturnType<typeof useEstado>): Questao[] {
  const g = (k: string) => q.get(k) ?? '', b = semAcento(g('b'))
  return D.questoes.filter((x) => (!g('u') || String(x.un) === g('u')) && (!g('t') || x.t.includes(g('t'))) && (!g('a') || x.sem.startsWith(g('a'))) && (!g('p') || x.prova === g('p')) && (!g('n') || String(x.niv) === g('n')) && (!g('r') || x.r.includes(g('r'))) && (!g('c') || x.rel === g('c')) && (!g('s') || (g('s') === 'fav' ? !!e.questoes[x.id]?.fav : g('s') === 'lab' ? !!x.sim : g('s') === 'auto' ? !!x.obj : g('s') === 'nova' ? e.questoes[x.id]?.nota === undefined : situacaoQ(e, x.id) === g('s'))) && (!b || semAcento(`${x.id} ${x.st} ${x.fig ?? ''}`).includes(b)))
}
export function Questoes() {
  const [q, setQ] = useSearchParams(), e = useEstado(), l = useMemo(() => filtrar(q, e), [q, e]), [mais, setMais] = useState(40)
  const set = (k: string, v: string) => { const n = new URLSearchParams(q); v ? n.set(k, v) : n.delete(k); setQ(n, { replace: true }); setMais(40) }
  const anos = [...new Set(D.questoes.map((x) => x.sem.slice(0, 4)))].sort().reverse(), t = q.get('t') ?? '', provas = [...new Set(D.questoes.map((x) => x.prova))]
  const S = ({ k, rot, o }: { k: string; rot: string; o: [string, string][] }) => <label className="campo"><span>{rot}</span><select value={q.get(k) ?? ''} onChange={(x) => set(k, x.target.value)}><option value="">Todos</option>{o.map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select></label>
  return (
    <div className="pag"><Titulo t="Banco de questões" sub={`${D.questoes.length} questões de provas de 2014 a 2026. Nenhuma prova traz gabarito oficial: as resoluções daqui foram elaboradas pela plataforma ou por você.`} />
      <div className="filtros" role="search">
        <label className="campo busca"><span>Buscar no enunciado</span><input type="search" value={q.get('b') ?? ''} onChange={(x) => set('b', x.target.value)} placeholder="Ex.: pivô, 87, hash duplo" /></label>
        <S k="u" rot="Unidade" o={[['1', 'Unidade 1'], ['2', 'Unidade 2'], ['3', 'Unidade 3'], ['0', 'Prova final']]} />
        <S k="t" rot="Assunto" o={Object.entries(D.topicos).filter(([k]) => k !== 'FU')} />
        <S k="a" rot="Ano" o={anos.map((a) => [a, a === '20XX' ? 'Sem data' : a])} />
        <S k="p" rot="Prova" o={provas.map((p) => [p, p])} />
        <S k="n" rot="Dificuldade estimada" o={Object.entries(NIVEL)} />
        <S k="r" rot="Tipo" o={Object.entries(D.raciocinios)} />
        <S k="s" rot="Situação" o={[['validada', SIT.validada], ['elaborada', SIT.elaborada], ['pendente', SIT.pendente], ['auto', 'Com correção automática'], ['lab', 'Com simulação pronta'], ['nova', 'Que não fiz ainda'], ['fav', 'Favoritas']]} />
      </div>
      {t && temGerador(t) && <details className="tr-d"><summary>Treinar {D.topicos[t]} com exercícios gerados</summary><Treino key={t} t={t} /></details>}
      <p className="conta" role="status">{l.length === 1 ? '1 questão' : `${l.length} questões`}{[...q.keys()].length > 0 && <button className="lk" onClick={() => setQ({}, { replace: true })}>Limpar filtros</button>}</p>
      {!l.length && <Vazio t="Nenhuma questão com esses filtros"><p>Tire um dos filtros ou busque por outro termo.</p></Vazio>}
      <ul className="lista-q">{l.slice(0, mais).map((x) => { const y = e.questoes[x.id]; return <li key={x.id}><Link to={`/questao/${x.id}?${q}`}><span className="q-id">{x.prova} {x.sem}<b>Questão {x.n}</b></span><span className="q-tx">{x.st.replace(/```[\s\S]*?```/g, ' ').replace(/[*#|]/g, '').replace(/\s+/g, ' ').slice(0, 190)}</span><span className="q-m">{D.topicos[x.t[0]]}{x.t.length > 1 ? ` e mais ${x.t.length - 1}` : ''}<i className={`s-${situacaoQ(e, x.id)}`}>{SIT[situacaoQ(e, x.id)]}</i>{y?.nota !== undefined && <i>{y.nota === 1 ? 'Acertei' : y.nota ? 'Em parte' : 'Errei'}</i>}</span></Link></li> })}</ul>
      {l.length > mais && <button className="btn" onClick={() => setMais(mais + 40)}>Mostrar mais {Math.min(40, l.length - mais)}</button>}
    </div>
  )
}
export function PaginaQuestao() { const { id = '' } = useParams(); return QPorId[id] ? <Uma key={id} q={QPorId[id]} /> : <div className="pag"><Vazio t="Questão não encontrada"><Link to="/questoes">Ver o banco</Link></Vazio></div> }
function Uma({ q }: { q: Questao }) {
  const e = useEstado(), [sp] = useSearchParams(), nav = useNavigate(), y = e.questoes[q.id] ?? {}, l = useMemo(() => filtrar(sp, e), [sp.toString()]), i = l.findIndex((x) => x.id === q.id) // eslint-disable-line
  const [r, setR] = useState(''), [fim, setFim] = useState(false), [ver, setVer] = useState(false), [tx, setTx] = useState(y.res ?? ''), [verPdf, setPdf] = useState(false), [fonte, setFonte] = useState(''), sit = situacaoQ(e, q.id), m = modDoTopico(q.t[0])
  const set = (f: (x: any) => void) => mudar((s) => { const x = (s.questoes[q.id] ??= {}); f(x); x.ts = Date.now() })
  const notar = (n: number, auto = false) => { set((x) => { x.nota = n }); registrar({ de: 'prova', ref: q.id, t: q.t[0], nota: n, ...(auto ? { auto: 1 as const, resp: r, certa: gabarito(q), enun: `${q.prova} ${q.sem}, questão ${q.n}` } : { enun: `${q.prova} ${q.sem}, questão ${q.n}` }) }); if (!auto) avisar('Resultado registrado.') }
  return (
    <div className="pag quest">
      <nav className="migalha"><Link to={`/questoes?${sp}`}>Banco de questões</Link><span>/</span><span>{q.id}</span></nav>
      <Titulo t={`${q.prova} de ${q.sem}, questão ${q.n}`} sub={`Vale ${q.val === '—' ? 'pontuação não informada' : q.val}.`} acao={<button className={`bt-i ${y.fav ? 'lig' : ''}`} aria-pressed={!!y.fav} aria-label="Favoritar questão" title="Favoritar questão" onClick={() => set((x) => { if (x.fav) delete x.fav; else x.fav = 1 })}><Icone n="estrela" cheio={!!y.fav} /></button>} />
      <Etiquetas q={q} />
      <p className="fontes">Fonte: <LinkPdf arq={q.pdf} pag={q.pg[0]}>{q.pdf}, página {q.pg.join(', ')}</LinkPdf>{q.ocr ? '. Texto obtido por OCR e conferido na imagem' : ''}. {!SITE && <button className="lk" onClick={() => setPdf(!verPdf)}>{verPdf ? 'Fechar o PDF' : 'Ver o PDF aqui'}</button>}</p>
      {verPdf && <iframe className="pdf" src={pdf(q.pdf, q.pg[0])} title="Prova original" />}
      <Enunciado q={q} />
      <section className="resolver"><h2>Sua resolução</h2>
        {q.obj ? <><Objetiva q={q} r={r} mudar={setR} fim={fim} />{!fim && <button className="btn forte" disabled={!completa(q, r)} onClick={() => { setFim(true); setVer(true); notar(notaObj(q, r), true) }}>Corrigir</button>}{fim && <p role="status"><b>{Math.round(notaObj(q, r) * 100)}% de acerto.</b> <button className="lk" onClick={() => { setFim(false); setR(''); setVer(false) }}>Tentar de novo</button></p>}</> : <p>Resolva no papel ou escreva abaixo. Tente antes de abrir a resolução.</p>}
        <textarea rows={6} value={tx} onChange={(x) => setTx(x.target.value)} aria-label="Resolução escrita" placeholder="Passo a passo da sua solução" />
        <div className="linha"><button className="btn" disabled={tx === (y.res ?? '')} onClick={() => { set((x) => { x.res = tx; if (!tx.trim()) delete x.validada }); avisar('Resolução salva.') }}>Salvar resolução</button>
          {!ver && <button className="btn" onClick={() => setVer(true)}>Mostrar a resolução da plataforma</button>}</div>
        {ver && <Resolucao q={q} />}
        {ver && !q.obj && <div className="auto"><p>Compare com a sua. Como você foi?</p><div className="linha">{([[1, 'Acertei'], [0.5, 'Acertei em parte'], [0, 'Errei']] as const).map(([n, t]) => <button key={t} className={`btn ${y.nota === n ? 'sel' : ''}`} aria-pressed={y.nota === n} onClick={() => notar(n)}>{t}</button>)}</div></div>}
        <div className="valid"><h3>Situação: {SIT[sit]}</h3>
          {y.validada ? <p>Conferida com: {y.validada.fonte}. <button className="lk" onClick={() => set((x) => { delete x.validada })}>Desfazer validação</button></p> : y.res?.trim() ? <form className="linha" onSubmit={(x) => { x.preventDefault(); if (fonte.trim()) { set((z) => { z.validada = { fonte: fonte.trim(), ts: Date.now() } }); avisar('Resolução marcada como validada.') } }}><input value={fonte} onChange={(x) => setFonte(x.target.value)} aria-label="Com quem você conferiu" placeholder="Conferi com… (professor, monitor, livro)" /><button className="btn" disabled={!fonte.trim()}>Marcar como validada</button></form> : <p>Para validar, salve a sua resolução e informe com quem ou com qual fonte você conferiu.</p>}</div>
      </section>
      <Anotar refe={`questao:${q.id}`} />
      <footer className="pe-aula">{i > 0 ? <button className="btn" onClick={() => nav(`/questao/${l[i - 1].id}?${sp}`)}>Questão anterior</button> : <span />}{m && <Link className="btn" to={`/aula/${m.aulas[0]}`}>Estudar {m.nome}</Link>}{i >= 0 && i < l.length - 1 ? <button className="btn forte" onClick={() => nav(`/questao/${l[i + 1].id}?${sp}`)}>Próxima questão</button> : <span />}</footer>
    </div>
  )
}
