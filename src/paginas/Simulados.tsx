import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { D, NIVEL, QPorId, modDoTopico, topicosEstudo } from '../nucleo/dados'
import { ItemSim, Simulado, avisar, mudar, useEstado } from '../nucleo/estado'
import { gerar, temGerador } from '../nucleo/geradores'
import { corrige, respostaCerta } from '../nucleo/exercicio'
import { FiguraGrafo, rico } from '../componentes/Exercicio'
import { paraUrl } from '../componentes/Simulador'
import { Enunciado, Etiquetas, Objetiva, Resolucao, completa, gabarito, notaObj } from '../componentes/Prova'
import { Barra, Confirma, Linha, Titulo } from '../componentes/ui'

const sorteia = <T,>(v: T[]) => { const r = [...v]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]] } return r }
const semente = () => Math.floor(Math.random() * 2 ** 31)
export default function Simulados() { const e = useEstado(), [ver, setVer] = useState(''); if (e.andamento) return <Fazendo s={e.andamento} aoFim={setVer} />; const s = e.simulados.find((x) => x.id === ver); return s ? <Resultado s={s} aoSair={() => setVer('')} /> : <Montar aoVer={setVer} /> }

function Montar({ aoVer }: { aoVer: (id: string) => void }) {
  const e = useEstado(), [us, setUs] = useState<number[]>([1]), [ts, setTs] = useState<string[]>([]), [qt, setQt] = useState(8), [nv, setNv] = useState(0), [min, setMin] = useState(60), [mix, setMix] = useState<'hist' | 'mista' | 'gerada'>('mista'), [so, setSo] = useState(false)
  const disp = topicosEstudo().filter((t) => us.includes(modDoTopico(t)?.un ?? 0)), sel = ts.filter((t) => disp.includes(t)), us2 = sel.length ? sel : disp
  const hist = useMemo(() => D.questoes.filter((q) => q.rel !== 'INCOMPLETA' && !q.duvida && q.t.some((t) => us2.includes(t)) && (sel.length || us.includes(q.un) || q.un === 0) && (!nv || q.niv === nv) && (!so || q.obj)), [us2.join(), nv, so, us.join()]), ger = us2.filter(temGerador) // eslint-disable-line
  const nH = mix === 'gerada' ? 0 : mix === 'hist' ? qt : Math.round(qt / 2), possivel = mix === 'gerada' ? ger.length > 0 : hist.length >= Math.min(nH, 1)
  const comecar = () => {
    const h = sorteia(hist).slice(0, nH), its: ItemSim[] = h.map((q) => ({ tipo: 'hist', ref: q.id, t: q.t.find((t) => us2.includes(t))! })), g = sorteia(ger); const nG = mix === 'hist' ? 0 : qt - its.length
    for (let i = 0; i < nG && g.length; i++) { const t = g[i % g.length]; its.push({ tipo: 'gerada', ref: `gerada:${t}`, t, semente: semente() }) }
    if (!its.length) return
    mudar((r) => { r.andamento = { id: `s${Date.now()}`, ini: Date.now(), min, itens: sorteia(its), atual: 0, nome: sel.length ? sel.map((t) => D.topicos[t]).join(', ') : us.map((u) => `Unidade ${u}`).join(' e ') } }); if (its.length < qt) avisar(`Só há ${its.length} questões com esses critérios.`); window.scrollTo(0, 0)
  }
  const tg = <T,>(l: T[], x: T) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x])
  return (
    <div className="pag"><Titulo t="Simulados" sub="Monte uma prova com questões antigas, inéditas ou as duas. Questões abertas são avaliadas por você no final, com a resolução ao lado." />
      <section className="monta">
        <fieldset><legend>Unidades</legend><div className="chips">{D.unidades.map((u) => <button key={u.id} aria-pressed={us.includes(u.id)} onClick={() => setUs(tg(us, u.id))}>{u.nome}</button>)}</div></fieldset>
        <fieldset><legend>Assuntos</legend><p>{sel.length ? '' : 'Nenhum marcado: entram todos os da unidade.'}</p><div className="chips">{disp.map((t) => <button key={t} aria-pressed={sel.includes(t)} onClick={() => setTs(tg(ts, t))}>{D.topicos[t]}</button>)}</div></fieldset>
        <fieldset><legend>Origem das questões</legend><div className="chips">{([['mista', 'Metade de cada'], ['hist', 'Só provas antigas'], ['gerada', 'Só inéditas geradas']] as const).map(([k, r]) => <button key={k} aria-pressed={mix === k} onClick={() => setMix(k)}>{r}</button>)}</div></fieldset>
        <div className="linha camp">
          <label className="campo"><span>Quantidade</span><input type="number" min={1} max={30} value={qt} onChange={(x) => setQt(Math.max(1, Math.min(30, Number(x.target.value) || 1)))} /></label>
          <label className="campo"><span>Tempo</span><select value={min} onChange={(x) => setMin(Number(x.target.value))}>{[[0, 'Sem limite'], [20, '20 minutos'], [40, '40 minutos'], [60, '1 hora'], [100, '1 h 40 min'], [120, '2 horas']].map(([v, r]) => <option key={v} value={v}>{r}</option>)}</select></label>
          <label className="campo"><span>Dificuldade das provas antigas</span><select value={nv} onChange={(x) => setNv(Number(x.target.value))} disabled={mix === 'gerada'}><option value={0}>Todas</option>{Object.entries(NIVEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        </div>
        {mix !== 'gerada' && <label className="marca"><input type="checkbox" checked={so} onChange={(x) => setSo(x.target.checked)} /> Das provas antigas, só as que têm correção automática</label>}
        <p className="nota">{mix !== 'gerada' && `${hist.length} questões antigas atendem aos critérios. `}{mix !== 'hist' && 'As inéditas são criadas na hora, com resposta calculada, e aparecem identificadas.'}</p>
        <button className="btn forte grande" disabled={!us.length || !possivel} onClick={comecar}>Começar simulado</button>
      </section>
      {e.simulados.length > 0 && <section><h2>Simulados feitos</h2><ul className="lista-s">{[...e.simulados].reverse().map((s) => <li key={s.id}><button onClick={() => aoVer(s.id)}><span>{s.nome}</span><small>{new Date(s.ini).toLocaleDateString('pt-BR')}, {s.itens.length} questões</small><b>{nota(s) === null ? 'avaliar' : fmt(nota(s)!)}</b></button></li>)}</ul></section>}
    </div>
  )
}
const nota = (s: Simulado) => { const v = s.itens.filter((i) => i.nota !== undefined); return v.length === s.itens.length ? (v.reduce((a, i) => a + i.nota!, 0) / v.length) * 10 : null }
const fmt = (n: number) => n.toFixed(1).replace('.', ',')
const ex = (i: ItemSim) => gerar(i.t, i.semente)

function finalizar(s: Simulado) {
  mudar((r) => {
    const a = r.andamento; if (!a || a.id !== s.id) return; a.fim = Date.now()
    for (const i of a.itens) {
      const resp = i.resp ?? ''
      if (i.tipo === 'gerada') { const x = ex(i); i.nota = resp !== '' && corrige(x, resp) ? 1 : 0; r.tentativas.push({ ts: Date.now(), de: 'simulado', ref: i.ref, t: i.t, nota: i.nota, enun: x.enun, resp: x.tipo === 'op' && resp !== '' ? x.ops![Number(resp)] : resp, certa: respostaCerta(x), auto: 1 }) }
      else { const q = QPorId[i.ref]; if (q.obj) { i.nota = notaObj(q, resp); r.tentativas.push({ ts: Date.now(), de: 'simulado', ref: q.id, t: i.t, nota: i.nota, enun: `${q.prova} ${q.sem}, questão ${q.n}`, resp, certa: gabarito(q), auto: 1 }); (r.questoes[q.id] ??= {}).nota = i.nota } else if (!resp.trim()) i.nota = 0 }
    }
    r.simulados.push(a); if (r.simulados.length > 60) r.simulados.shift(); delete r.andamento
  }); window.scrollTo(0, 0)
}
function Fazendo({ s, aoFim }: { s: Simulado; aoFim: (id: string) => void }) {
  const [t, setT] = useState(Date.now()), fim = s.min ? s.ini + s.min * 60000 : 0, it = s.itens[s.atual], q = it.tipo === 'hist' ? QPorId[it.ref] : null, x = useMemo(() => (it.tipo === 'gerada' ? ex(it) : null), [it.semente, it.t]), acabou = useRef(false) // eslint-disable-line
  const terminar = () => { if (acabou.current) return; acabou.current = true; aoFim(s.id); finalizar(s) }
  useEffect(() => { const h = setInterval(() => setT(Date.now()), 1000); return () => clearInterval(h) }, [])
  useEffect(() => { if (fim && t >= fim) { avisar('O tempo acabou. O simulado foi entregue.'); terminar() } }, [t]) // eslint-disable-line
  const resta = fim ? Math.max(0, Math.round((fim - t) / 1000)) : Math.round((t - s.ini) / 1000), rel = `${Math.floor(resta / 60)}:${String(resta % 60).padStart(2, '0')}`
  const set = (r: string) => mudar((e) => { e.andamento!.itens[s.atual].resp = r }), ir = (k: number) => { mudar((e) => { e.andamento!.atual = k }); window.scrollTo(0, 0) }, tem = (i: ItemSim) => { const r = i.resp ?? ''; const o = i.tipo === 'hist' ? QPorId[i.ref] : null; return o?.obj ? completa(o, r) : !!r.trim() }, bran = s.itens.filter((i) => !tem(i)).length
  return (
    <div className="pag fazendo">
      <header className="s-topo"><h1>Simulado: {s.nome}</h1><time role="timer" className={fim && resta < 300 ? 'pouco' : ''} aria-label={fim ? 'Tempo restante' : 'Tempo decorrido'}>{rel}</time></header>
      <ol className="s-nav" aria-label="Questões">{s.itens.map((i, k) => <li key={k}><button aria-current={k === s.atual} className={tem(i) ? 'v' : ''} onClick={() => ir(k)} aria-label={`Questão ${k + 1}${tem(i) ? ', respondida' : ''}`}>{k + 1}</button></li>)}</ol>
      <section key={s.atual} className="s-q">
        {q ? <><h2>{q.prova} de {q.sem}, questão {q.n}</h2><Etiquetas q={q} /><Enunciado q={q} />{q.obj ? <Objetiva q={q} r={it.resp ?? ''} mudar={set} /> : <textarea rows={9} value={it.resp ?? ''} onChange={(e) => set(e.target.value)} aria-label="Sua resposta" placeholder="Escreva a resposta ou resuma aqui o que fez no papel. Você avalia no final." />}</>
          : <><h2>Questão inédita<span className="ger">gerada pela plataforma</span></h2><p className="etq"><span>{D.topicos[it.t]}</span></p><p className="ex-en"><Linha h={rico(x!.enun)} /></p>{x!.codigo && <pre className="cod">{x!.codigo}</pre>}{x!.grafo && <FiguraGrafo {...x!.grafo} />}
            {x!.tipo === 'op' ? <div className="ops">{x!.ops!.map((o, i) => <button key={i} className={`op ${it.resp === String(i) ? 'sel' : ''}`} aria-pressed={it.resp === String(i)} onClick={() => set(String(i))}><Linha h={rico(o)} /></button>)}</div> : <input className="s-in" value={it.resp ?? ''} onChange={(e) => set(e.target.value)} aria-label="Sua resposta" placeholder="Sua resposta" autoComplete="off" />}</>}
      </section>
      <footer className="pe-aula"><button className="btn" disabled={!s.atual} onClick={() => ir(s.atual - 1)}>Anterior</button><Confirma rot="Entregar" pergunta={bran ? `${bran} em branco. Entregar assim?` : 'Entregar o simulado?'} aoSim={terminar} /><button className="btn forte" disabled={s.atual === s.itens.length - 1} onClick={() => ir(s.atual + 1)}>Próxima</button></footer>
      <p className="nota">As respostas são salvas a cada mudança. {fim ? 'O relógio continua correndo se você sair.' : ''} <Confirma className="lk" rot="Descartar simulado" pergunta="Descartar sem corrigir?" aoSim={() => mudar((r) => { delete r.andamento })} /></p>
    </div>
  )
}
function Resultado({ s, aoSair }: { s: Simulado; aoSair: () => void }) {
  const n = nota(s), falta = s.itens.filter((i) => i.nota === undefined).length, por: Record<string, number[]> = {}; s.itens.forEach((i) => i.nota !== undefined && (por[i.t] ??= []).push(i.nota)); const md = Object.entries(por).map(([t, v]) => [t, v.reduce((a, b) => a + b, 0) / v.length, v.length] as const).sort((a, b) => a[1] - b[1]), fr = md.filter((x) => x[1] < 0.7)
  const c = s.itens.filter((i) => i.nota === 1).length, p = s.itens.filter((i) => i.nota !== undefined && i.nota > 0 && i.nota < 1).length, er = s.itens.filter((i) => i.nota === 0).length
  const avaliar = (k: number, v: number) => mudar((r) => { const i = r.simulados.find((x) => x.id === s.id)!.itens[k], q = QPorId[i.ref], nova = i.nota === undefined; i.nota = v; (r.questoes[q.id] ??= {}).nota = v; if (nova) r.tentativas.push({ ts: Date.now(), de: 'simulado', ref: q.id, t: i.t, nota: v, enun: `${q.prova} ${q.sem}, questão ${q.n}` }) })
  return (
    <div className="pag"><nav className="migalha"><button className="lk" onClick={aoSair}>Simulados</button><span>/</span><span>{new Date(s.ini).toLocaleDateString('pt-BR')}</span></nav>
      <Titulo t={`Resultado: ${s.nome}`} sub={`Feito em ${Math.max(1, Math.round(((s.fim ?? s.ini) - s.ini) / 60000))} min.`} />
      <section className="nota-s">{n === null ? <><p className="num">Falta avaliar {falta}</p><p>Compare suas respostas abertas com a resolução, abaixo, e marque como foi. A nota aparece em seguida.</p></> : <><p className="num">{fmt(n)}<small> de 10</small></p><p>{c} certas, {p} em parte, {er} erradas ou em branco.{s.itens.some((i) => i.tipo === 'hist' && !QPorId[i.ref].obj) ? ' As questões abertas entram com a sua autoavaliação.' : ''}</p></>}</section>
      {md.length > 0 && <section><h2>Desempenho por assunto</h2><div className="desemp">{md.map(([t, v, q]) => <div key={t}><span>{D.topicos[t]} <small>({q})</small></span><Barra v={v} rot={D.topicos[t]} /><b>{Math.round(v * 100)}%</b></div>)}</div></section>}
      {n !== null && <section><h2>O que estudar agora</h2>{fr.length ? <ul>{fr.map(([t]) => { const m = modDoTopico(t)!; return <li key={t}><b>{D.topicos[t]}:</b> refaça <Link to={`/aula/${m.aulas[m.aulas.length - 1]}`}>{D.aulas[m.aulas[m.aulas.length - 1]].titulo}</Link> e <Link to={`/questoes?t=${t}`}>treine com novas questões</Link>.</li> })}</ul> : <p>Nenhum assunto ficou abaixo de 70%. Tente um simulado com mais questões ou dificuldade maior.</p>}</section>}
      <section><h2>Correção</h2>{s.itens.map((i, k) => { const q = i.tipo === 'hist' ? QPorId[i.ref] : null, x = i.tipo === 'gerada' ? ex(i) : null; return (
        <details key={k} className="corr" open={i.nota === undefined || undefined}><summary><b>{k + 1}.</b> {q ? `${q.prova} ${q.sem}, questão ${q.n}` : 'Questão inédita gerada'}: {D.topicos[i.t]}<i className={i.nota === 1 ? 'ok' : i.nota === 0 ? 'er' : ''}>{i.nota === undefined ? 'avaliar' : i.nota === 1 ? 'certa' : i.nota ? `${Math.round(i.nota * 100)}%` : i.resp?.trim() ? 'errada' : 'em branco'}</i></summary>
          {q ? <><Enunciado q={q} />{q.obj ? <Objetiva q={q} r={i.resp ?? ''} mudar={() => {}} fim /> : <><h4>Sua resposta</h4><p className="pre">{i.resp?.trim() || 'Em branco.'}</p></>}<Resolucao q={q} />{!q.obj && i.resp?.trim() && <div className="linha">{([[1, 'Acertei'], [0.5, 'Em parte'], [0, 'Errei']] as const).map(([v, t]) => <button key={t} className={`btn ${i.nota === v ? 'sel' : ''}`} aria-pressed={i.nota === v} onClick={() => avaliar(k, v)}>{t}</button>)}</div>}</>
            : <><p><Linha h={rico(x!.enun)} /></p>{x!.codigo && <pre className="cod">{x!.codigo}</pre>}{x!.grafo && <FiguraGrafo {...x!.grafo} />}<p>Sua resposta: {i.resp ? <Linha h={rico(x!.tipo === 'op' ? x!.ops![Number(i.resp)] : i.resp)} /> : 'em branco'}.</p><div className={`ret ret-${i.nota ? 'certo' : 'errado'}`}><b>Resposta: <Linha h={rico(respostaCerta(x!))} />.</b> <Linha h={rico(x!.exp)} />{x!.sim && <> <Link to={paraUrl(x!.sim.alg, x!.sim.p)} target="_blank">Ver no laboratório</Link></>}</div></>}
        </details>) })}</section>
      <button className="btn forte" onClick={aoSair}>Montar outro simulado</button>
    </div>
  )
}
