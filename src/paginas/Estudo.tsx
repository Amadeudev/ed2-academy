import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { D, QPorId, modDoTopico, topicosEstudo } from '../nucleo/dados'
import { REPO, SITE } from '../nucleo/site'
import { MATRICULA_EXEMPLO } from '../nucleo/matricula'
import { agora, avaliarCartao, avisar, dia, inicial, minutos, mudar, restaurar, sequencia, somaDias, useEstado } from '../nucleo/estado'
import { cartoesAtivos, desempenho, feita, vencidos } from '../nucleo/progresso'
import { Barra, Confirma, Icone, Linha, Titulo, Vazio } from '../componentes/ui'
import { rico } from '../componentes/Exercicio'

/* ---------- Revisão espaçada ---------- */
export function Revisao() {
  const e = useEstado(), [fila, setFila] = useState(() => vencidos(e).map((c) => c.id)), [vira, setVira] = useState(false), [feitos, setF] = useState(0), [n, setN] = useState({ f: '', v: '', topico: '' }), at = cartoesAtivos(e), c = at.find((x) => x.id === fila[0]), tot = at.length, h = dia()
  const nota = (q: 0 | 1 | 2 | 3) => { avaliarCartao(c!.id, q); setVira(false); setF(feitos + 1); setFila(q === 0 ? [...fila.slice(1), c!.id] : fila.slice(1)) }
  useEffect(() => { const k = (x: KeyboardEvent) => { if ((x.target as HTMLElement).closest('input,textarea,select,button')) return; if (x.key === ' ' && c) { x.preventDefault(); setVira(true) } if (vira && '1234'.includes(x.key)) nota((Number(x.key) - 1) as 0) }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) })
  const prev = [1, 2, 3, 4, 5, 6, 7].map((d) => [d, at.filter((x) => e.cartoes[x.id]?.prox === somaDias(d)).length] as const)
  return (
    <div className="pag"><Titulo t="Revisão espaçada" sub="Cada cartão volta no dia em que você está prestes a esquecer. Os cartões de uma aula entram aqui quando você a conclui." />
      {c ? <section className="cartao">
        <p className="nota">{fila.length} {fila.length === 1 ? 'restante' : 'restantes'} hoje, {D.topicos[c.topico] ?? c.topico}</p>
        <div className="face"><Linha h={rico(c.f)} /></div>
        {vira ? <><div className="face verso"><Linha h={rico(c.v)} /></div><p>Quanto custou lembrar?</p><div className="linha">{(['Não lembrei', 'Difícil', 'Bom', 'Fácil'] as const).map((r, i) => <button key={r} className="btn" onClick={() => nota(i as 0)}>{r}</button>)}</div>{c.aula && <p><Link to={`/aula/${c.aula}`}>Rever a aula {D.aulas[c.aula].titulo}</Link></p>}</> : <button className="btn forte grande" onClick={() => setVira(true)}>Mostrar resposta</button>}
      </section> : tot ? <Vazio t={feitos ? 'Revisão de hoje concluída' : 'Nada para revisar hoje'}><p>{prev.some((p) => p[1]) ? `Próximos dias: ${prev.filter((p) => p[1]).map(([d, q]) => `${q} em ${d === 1 ? '1 dia' : `${d} dias`}`).join(', ')}.` : 'Os próximos cartões vencem daqui a mais de uma semana.'}</p></Vazio> : <Vazio t="Você ainda não tem cartões"><p>Conclua a primeira aula ou crie um cartão abaixo.</p><Link className="btn forte" to="/trilha">Ir para a trilha</Link></Vazio>}
      <section><h2>Criar um cartão</h2><form className="novo-c" onSubmit={(x: FormEvent) => { x.preventDefault(); const id = `meu-${Date.now()}`; mudar((r) => { r.meus.push({ id, topico: n.topico || 'FU', f: n.f.trim(), v: n.v.trim() }) }); setFila([...fila, id]); setN({ f: '', v: '', topico: n.topico }); avisar('Cartão criado e incluído na revisão de hoje.') }}>
        <label className="campo"><span>Pergunta</span><input value={n.f} onChange={(x) => setN({ ...n, f: x.target.value })} /></label><label className="campo"><span>Resposta</span><textarea rows={2} value={n.v} onChange={(x) => setN({ ...n, v: x.target.value })} /></label><label className="campo"><span>Assunto</span><select value={n.topico} onChange={(x) => setN({ ...n, topico: x.target.value })}>{topicosEstudo().map((t) => <option key={t} value={t}>{D.topicos[t]}</option>)}</select></label><button className="btn" disabled={!n.f.trim() || !n.v.trim()}>Criar cartão</button></form></section>
      {tot > 0 && <details className="tr-d"><summary>Todos os cartões ({tot})</summary><ul className="cards-l">{at.map((x) => <li key={x.id}><b><Linha h={rico(x.f)} /></b><span><Linha h={rico(x.v)} /></span><small>{(e.cartoes[x.id]?.prox ?? h) <= h ? 'revisar hoje' : `volta em ${e.cartoes[x.id].prox.split('-').reverse().slice(0, 2).join('/')}`}</small>{x.id.startsWith('meu-') && <button className="bt-i" aria-label="Apagar cartão" title="Apagar cartão" onClick={() => { mudar((r) => { r.meus = r.meus.filter((y) => y.id !== x.id); delete r.cartoes[x.id] }); setFila(fila.filter((y) => y !== x.id)) }}><Icone n="lixo" t={16} /></button>}</li>)}</ul></details>}
    </div>
  )
}

/* ---------- Progresso ---------- */
const DE = { fixacao: 'Fixação', teste: 'Teste de aula', treino: 'Treino', prova: 'Questão de prova', simulado: 'Simulado' }
export function Progresso() {
  const e = useEstado(), d = desempenho(e), [ft, setFt] = useState(''), [soErro, setSo] = useState(true), seg = Object.keys(e.tempo).filter((k) => k > somaDias(-7)).reduce((s, k) => s + e.tempo[k], 0), ini = new Date(somaDias(-6) + 'T00:00').getTime(), aS = Object.values(e.aulas).filter((a) => a.feita && a.feita >= ini).length
  const h = [...e.tentativas].reverse().filter((t) => (!ft || t.t === ft) && (!soErro || t.nota < 1)), dias = Array.from({ length: 84 }, (_, i) => somaDias(i - 83)), mx = Math.max(e.perfil.metaMin * 60, 1), feitas = Object.values(e.aulas).filter((a) => a.feita).length
  const ref = (r: string) => (QPorId[r] ? `/questao/${r}` : D.aulas[r.split(':')[0]] ? `/aula/${r.split(':')[0]}` : null)
  return (
    <div className="pag"><Titulo t="Progresso" sub={`${feitas} de ${Object.keys(D.aulas).length} aulas concluídas, ${e.tentativas.length} exercícios registrados, ${sequencia(e)} ${sequencia(e) === 1 ? 'dia seguido' : 'dias seguidos'} de estudo.`} />
      <section><h2>Metas da semana</h2><div className="desemp"><div><span>Tempo: {minutos(seg)} de {minutos(e.perfil.metaMin * 60 * 7)}</span><Barra v={Math.min(1, seg / (e.perfil.metaMin * 420))} rot="Meta de tempo" /><b>{Math.round(Math.min(1, seg / (e.perfil.metaMin * 420)) * 100)}%</b></div><div><span>Aulas: {aS} de {e.perfil.metaAulas}</span><Barra v={Math.min(1, aS / e.perfil.metaAulas)} rot="Meta de aulas" /><b>{Math.round(Math.min(1, aS / e.perfil.metaAulas) * 100)}%</b></div></div><p>Últimos 7 dias. <Link to="/ajustes">Mudar metas</Link></p></section>
      <section><h2>Dias de estudo</h2><div className="calor" role="img" aria-label={`${dias.filter((x) => e.tempo[x]).length} dias com estudo nas últimas 12 semanas`}>{dias.map((x) => <i key={x} title={`${x.split('-').reverse().join('/')}: ${minutos(e.tempo[x] ?? 0)}`} style={{ opacity: e.tempo[x] ? 0.35 + 0.65 * Math.min(1, e.tempo[x] / mx) : undefined }} className={e.tempo[x] ? 'on' : ''} />)}</div></section>
      <section><h2>Desempenho por assunto</h2>{Object.keys(d).length ? <div className="desemp">{Object.entries(d).sort((a, b) => a[1].nota - b[1].nota).map(([t, v]) => <div key={t}><span>{D.topicos[t]} <small>({v.n} {v.n === 1 ? 'resposta' : 'respostas'}{v.n < 3 ? ', ainda é pouco para avaliar' : ''})</small></span><Barra v={v.nota} rot={D.topicos[t]} /><b>{Math.round(v.nota * 100)}%</b><Link to={v.nota < 0.7 && modDoTopico(t) ? `/aula/${modDoTopico(t)!.aulas[0]}` : `/questoes?t=${t}`}>{v.nota < 0.7 ? 'Rever' : 'Praticar'}</Link></div>)}</div> : <p>Sem respostas ainda. O cálculo usa as 25 últimas de cada assunto, com peso maior para as mais recentes.</p>}</section>
      <section><h2>Histórico de exercícios</h2><div className="linha"><label className="campo"><span>Assunto</span><select value={ft} onChange={(x) => setFt(x.target.value)}><option value="">Todos</option>{Object.keys(d).map((t) => <option key={t} value={t}>{D.topicos[t]}</option>)}</select></label><label className="marca"><input type="checkbox" checked={soErro} onChange={(x) => setSo(x.target.checked)} /> Só os erros</label></div>
        {h.length ? <ul className="hist">{h.slice(0, 60).map((t, i) => <li key={t.ts + '' + i} className={t.nota === 1 ? 'ok' : 'er'}><small>{new Date(t.ts).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}, {DE[t.de]}, {D.topicos[t.t]}</small><p><Linha h={rico(t.enun ?? t.ref)} /></p><p>{t.resp?.trim() ? <>Você respondeu <b><Linha h={rico(t.resp)} /></b>. </> : t.auto ? 'Em branco. ' : `Autoavaliação: ${t.nota === 1 ? 'acertei' : t.nota ? 'em parte' : 'errei'}. `}{t.nota < 1 && t.certa && <>O certo é <b><Linha h={rico(t.certa)} /></b>. </>}{ref(t.ref) && <Link to={ref(t.ref)!}>Rever</Link>}</p></li>)}</ul> : <p>{soErro ? 'Nenhum erro registrado com esse filtro.' : 'Nada registrado ainda.'}</p>}</section>
    </div>
  )
}

/* ---------- Caderno ---------- */
export function Caderno() {
  const e = useEstado(), [b, setB] = useState(''), ns = [...e.notas].reverse().filter((n) => n.texto.toLowerCase().includes(b.toLowerCase())), fq = Object.entries(e.questoes).filter(([, v]) => v.fav).map(([k]) => QPorId[k]).filter(Boolean)
  const de = (r: string) => { const [t, id] = r.split(/:(.+)/); return t === 'aula' && D.aulas[id] ? { u: `/aula/${id}`, n: D.aulas[id].titulo } : QPorId[id] ? { u: `/questao/${id}`, n: `${QPorId[id].prova} ${QPorId[id].sem}, questão ${QPorId[id].n}` } : null }
  return (
    <div className="pag"><Titulo t="Caderno" sub="Suas anotações e o que você marcou com estrela." />
      <section><h2>Anotações</h2>{e.notas.length > 3 && <input type="search" value={b} onChange={(x) => setB(x.target.value)} aria-label="Buscar nas anotações" placeholder="Buscar nas anotações" />}
        {ns.length ? ns.map((n) => { const o = de(n.ref); return <article key={n.id} className="nt"><div><p>{n.texto}</p><small>{new Date(n.ts).toLocaleDateString('pt-BR')}{o && <>, em <Link to={o.u}>{o.n}</Link></>}</small></div><button className="bt-i" aria-label="Apagar anotação" title="Apagar" onClick={() => mudar((r) => { r.notas = r.notas.filter((x) => x.id !== n.id) })}><Icone n="lixo" t={17} /></button></article> }) : <p>{b ? 'Nenhuma anotação com esse termo.' : 'No fim de cada aula e de cada questão há um espaço para anotar. O que você escrever aparece aqui.'}</p>}</section>
      <section><h2>Aulas favoritas</h2>{e.favAulas.length ? <ul className="fav">{e.favAulas.filter((a) => D.aulas[a]).map((a) => <li key={a}><Link to={`/aula/${a}`}>{D.aulas[a].titulo}</Link>{feita(e, a) && <small> concluída</small>}</li>)}</ul> : <p>Nenhuma ainda.</p>}</section>
      <section><h2>Questões favoritas</h2>{fq.length ? <ul className="fav">{fq.map((q) => <li key={q.id}><Link to={`/questao/${q.id}`}>{q.prova} {q.sem}, questão {q.n}</Link> <small>{D.topicos[q.t[0]]}</small></li>)}</ul> : <p>Nenhuma ainda.</p>}</section>
    </div>
  )
}

/* ---------- Ajustes ---------- */
export function Ajustes() {
  const e = useEstado(), p = e.perfil, arq = useRef<HTMLInputElement>(null), [ia, setIa] = useState<any>(null), { hash } = useLocation(), [mat, setMat] = useState(p.matricula), [nm, setNm] = useState(p.nome), okM = /^\d{4,12}$/.test(mat)
  useEffect(() => { if (SITE) { setIa({ off: true }); return } fetch('/api/saude').then((r) => r.json()).then(setIa).catch(() => setIa({ off: true })) }, [])
  useEffect(() => { if (hash) document.getElementById(hash.slice(1))?.scrollIntoView() }, [hash])
  const set = (f: (x: typeof p) => void) => mudar((r) => f(r.perfil))
  const baixar = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(agora(), null, 1)], { type: 'application/json' })); a.download = `ed2-academy-${dia()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000) }
  const ler = async (x: ChangeEvent<HTMLInputElement>) => { const f = x.target.files?.[0]; x.target.value = ''; if (!f) return; try { restaurar(JSON.parse(await f.text())); setNm(agora().perfil.nome); setMat(agora().perfil.matricula); avisar('Backup restaurado.') } catch (z: any) { avisar(z instanceof SyntaxError ? 'O arquivo não é um backup válido.' : z.message) } }
  return (
    <div className="pag ajustes"><Titulo t="Ajustes" />
      <section><h2>Você</h2>
        <label className="campo"><span>Nome</span><input value={nm} maxLength={40} onChange={(x) => setNm(x.target.value)} onBlur={() => set((r) => { r.nome = nm.trim() })} /></label>
        <label className="campo"><span>Matrícula para os exercícios</span><input value={mat} inputMode="numeric" onChange={(x) => { setMat(x.target.value); if (/^\d{4,12}$/.test(x.target.value)) set((r) => { r.matricula = x.target.value }) }} aria-invalid={!okM} /><small>{okM ? `41 questões de prova usam dígitos da matrícula. O padrão, ${MATRICULA_EXEMPLO}, é o exemplo que as próprias provas trazem.` : 'Use de 4 a 12 dígitos.'}</small></label></section>
      <section><h2>Metas</h2><div className="linha"><label className="campo"><span>Minutos por dia</span><input type="number" min={5} max={480} value={p.metaMin} onChange={(x) => set((r) => { r.metaMin = Math.max(5, Math.min(480, Number(x.target.value) || 5)) })} /></label><label className="campo"><span>Aulas por semana</span><input type="number" min={1} max={44} value={p.metaAulas} onChange={(x) => set((r) => { r.metaAulas = Math.max(1, Math.min(44, Number(x.target.value) || 1)) })} /></label></div></section>
      <section><h2>Trilha e aparência</h2><label className="marca"><input type="checkbox" checked={p.livre} onChange={(x) => set((r) => { r.livre = x.target.checked })} /> Modo livre: abrir qualquer aula, mesmo sem concluir os pré-requisitos</label>
        <label className="campo"><span>Tema</span><select value={p.tema} onChange={(x) => set((r) => { r.tema = x.target.value as 'escuro' })}><option value="escuro">Escuro</option><option value="claro">Claro</option></select></label></section>
      <section id="ia"><h2>Professor IA</h2>{ia?.ia ? <p>Ligado, com o modelo {ia.modelo}. A chave fica só no servidor e nunca chega ao navegador.</p> : <><p>{SITE ? <>No site, o Professor responde com as aulas e com exercícios novos. A conversa com IA exige uma chave paga, que ficaria exposta aqui. Para usá-la, rode a plataforma no seu computador: as instruções estão no <a href={REPO} target="_blank" rel="noreferrer">repositório</a>.</> : ia?.off ? 'Esta cópia está sem servidor, então o Professor IA não pode ser ligado aqui.' : 'Desligado. O modo local continua funcionando sem chave. Para ligar a conversa com IA:'}</p>{!ia?.off && <ol><li>Crie uma chave em console.anthropic.com. O uso da API é pago à parte.</li><li>Na pasta do projeto, copie o arquivo <code>.env.exemplo</code> com o nome <code>.env</code>.</li><li>Preencha <code>ANTHROPIC_API_KEY=</code> com a sua chave e salve.</li><li>Feche a janela do servidor e abra a plataforma de novo.</li></ol>}</>}</section>
      <section><h2>Seus dados</h2>{SITE ? <p>O progresso fica só neste navegador e não é enviado a ninguém. Se você limpar os dados do navegador, ele some. Baixe um backup de vez em quando, também para continuar em outro aparelho.</p> : <p>O progresso fica no seu computador, no arquivo <code>dados/progresso.json</code>, com uma cópia por dia de uso em <code>dados/copias</code>.</p>}<div className="linha"><button className="btn" onClick={baixar}>Baixar backup</button><button className="btn" onClick={() => arq.current?.click()}>Restaurar backup</button><input ref={arq} type="file" accept="application/json,.json" hidden onChange={ler} /><Confirma rot="Apagar todo o progresso" pergunta="Apagar aulas, respostas e anotações?" aoSim={() => { restaurar({ ...inicial(), perfil: { ...inicial().perfil, tema: p.tema } }); setNm(''); setMat(MATRICULA_EXEMPLO); avisar('Progresso apagado.') }} /></div></section>
    </div>
  )
}
