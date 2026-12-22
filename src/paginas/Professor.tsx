import { FormEvent, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import DOMPurify from 'dompurify'
import { marked } from 'marked'
import { Bloco, D, modDoTopico } from '../nucleo/dados'
import { agora, mudar, registrar, useEstado } from '../nucleo/estado'
import { SITE } from '../nucleo/site'
import { gerar, temGerador } from '../nucleo/geradores'
import { respostaCerta } from '../nucleo/exercicio'
import { fracos, proxima } from '../nucleo/progresso'
import { RespostaLocal, perfilTexto, responderLocal } from '../nucleo/tutor'
import Exercicio from '../componentes/Exercicio'
import Tocador from '../componentes/Simulador'
import { Confirma, Html, LinkPdf, Titulo } from '../componentes/ui'
import { limpa } from './Aula'

const md = (s: string) => DOMPurify.sanitize(marked.parse(s, { async: false, gfm: true, breaks: true }) as string, { FORBID_TAGS: ['img', 'style', 'form', 'input', 'iframe'] })
const SUG = ['Não entendi rotação dupla na AVL', 'Quero um exercício de Dijkstra', 'O que é uma recorrência?', 'Quais são minhas dificuldades?', 'O que devo estudar agora?']
export default function Professor() {
  const e = useEstado(), [ia, setIa] = useState<{ ia: boolean; modelo: string | null } | null>(null), [t, setT] = useState(''), [parc, setParc] = useState<string | null>(null), [erro, setErro] = useState(''), fim = useRef<HTMLDivElement>(null), ab = useRef<AbortController | null>(null)
  useEffect(() => { if (SITE) { setIa({ ia: false, modelo: null }); return } fetch('/api/saude').then((r) => (r.ok ? r.json() : Promise.reject())).then(setIa).catch(() => setIa({ ia: false, modelo: null })); return () => ab.current?.abort() }, [])
  useEffect(() => { fim.current?.scrollIntoView({ block: 'end' }) }, [e.conversa.length, parc !== null])
  const poe = (de: 'aluno' | 'professor', texto: string, local?: RespostaLocal) => mudar((r) => { r.conversa.push({ de, texto, ts: Date.now(), ...(local ? { local } : {}) }); r.conversa = r.conversa.slice(-80) })
  const perguntar = async (q: string) => {
    const x = q.trim(); if (!x || parc !== null) return; setT(''); setErro(''); const ant = agora().conversa.filter((m) => m.de === 'aluno').map((m) => m.texto); poe('aluno', x); setParc('')
    if (!ia?.ia) { const r = await responderLocal(x, ant, agora()); setParc(null); poe('professor', '', r); return }
    ab.current = new AbortController(); let ac = ''
    try {
      const r = await fetch('/api/professor', { method: 'POST', signal: ab.current.signal, headers: { 'content-type': 'application/json', 'x-ed2': '1' }, body: JSON.stringify({ mensagens: agora().conversa.filter((m) => m.texto).map(({ de, texto }) => ({ de, texto })), perfil: perfilTexto(agora()) }) })
      if (!r.ok) throw new Error((await r.json()).erro)
      const rd = r.body!.getReader(), dc = new TextDecoder(); for (;;) { const { done, value } = await rd.read(); if (done) break; ac += dc.decode(value, { stream: true }); setParc(ac) }
      if (!ac.trim()) throw new Error('A resposta veio vazia. Tente de novo.')
      poe('professor', ac)
    } catch (z: any) { if (ac.trim()) poe('professor', ac); if (z.name !== 'AbortError') setErro(z.message === 'Failed to fetch' ? 'O servidor da plataforma não respondeu. Confira se a janela dele está aberta.' : z.message) }
    setParc(null)
  }
  return (
    <div className="pag prof"><Titulo t="Professor IA" sub={ia === null ? 'Verificando…' : ia.ia ? `Ligado, com o modelo ${ia.modelo}. As respostas usam as aulas e os slides como base, mas podem conter erros: confira a fonte citada.` : SITE ? 'Sem inteligência artificial nesta versão: encontro a explicação nas aulas e crio exercícios com dados novos.' : 'Modo local, sem inteligência artificial: encontro a explicação nas aulas e nos slides e crio exercícios. Para conversar livremente, configure uma chave de API.'} acao={e.conversa.length > 0 ? <Confirma rot="Limpar conversa" pergunta="Apagar tudo?" aoSim={() => mudar((r) => { r.conversa = [] })} /> : undefined} />
      {ia && !ia.ia && <p><Link to="/ajustes#ia">{SITE ? 'Como conversar com IA' : 'Como ligar o Professor IA'}</Link></p>}
      <div className="conv" aria-live="polite">
        {!e.conversa.length && <div className="sug"><p>Pergunte sobre qualquer assunto da disciplina. Por exemplo:</p>{SUG.map((s) => <button key={s} className="btn" onClick={() => perguntar(s)}>{s}</button>)}</div>}
        {e.conversa.map((m, i) => <div key={m.ts + '-' + i} className={`msg ${m.de}`}>{m.de === 'aluno' ? <p>{m.texto}</p> : m.local ? <Local r={m.local} aoPedir={perguntar} /> : <Html h={md(m.texto)} />}</div>)}
        {parc !== null && <div className="msg professor">{parc ? <Html h={md(parc)} /> : <p>{ia?.ia ? 'Lendo os materiais…' : 'Procurando nas aulas…'}</p>}</div>}
        {erro && <p className="erro" role="alert">{erro}</p>}<div ref={fim} />
      </div>
      <form className="perg" onSubmit={(x: FormEvent) => { x.preventDefault(); perguntar(t) }}><textarea rows={2} value={t} onChange={(x) => setT(x.target.value)} aria-label="Sua dúvida" placeholder="Escreva sua dúvida" onKeyDown={(x) => { if (x.key === 'Enter' && !x.shiftKey) { x.preventDefault(); perguntar(t) } }} />{parc !== null && ia?.ia ? <button type="button" className="btn" onClick={() => ab.current?.abort()}>Parar</button> : <button className="btn forte" disabled={!t.trim() || parc !== null}>Perguntar</button>}</form>
    </div>
  )
}
function Local({ r, aoPedir }: { r: RespostaLocal; aoPedir: (q: string) => void }) {
  const e = useEstado(), sl = r.slides?.length ? <p className="fontes">Nos slides: {r.slides.map((s, i) => <span key={i}>{i ? '; ' : ''}<LinkPdf arq={s.pdf} pag={s.pag}>aula {s.aula}, p. {s.pag}</LinkPdf></span>)}</p> : null
  if (r.tipo === 'exercicio') { const x = gerar(r.t!, r.semente); return <><p>Um exercício de {D.topicos[r.t!]}, com dados novos. Tente antes de pedir a resposta: se errar, dou mais uma chance.</p><Exercicio e={x} aoResponder={(ok, t) => registrar({ de: 'treino', ref: `professor:${r.t}`, t: r.t!, nota: ok ? 1 : 0, enun: x.enun, resp: t, certa: respostaCerta(x), auto: 1 })} /><button className="btn" onClick={() => aoPedir(`Quero mais um exercício de ${D.topicos[r.t!]}`)}>Quero outro</button></> }
  if (r.tipo === 'dificuldades') { const f = fracos(e), er = e.tentativas.filter((t) => t.nota < 1 && t.enun).slice(-3).reverse(); return e.tentativas.length < 5 ? <p>Ainda não há respostas suficientes para eu identificar um padrão. Faça os exercícios de uma aula e pergunte de novo.</p> : <>{f.length ? <><p>Pelos seus exercícios, vale reforçar:</p><ul>{f.map((t) => { const m = modDoTopico(t)!; return <li key={t}><b>{D.topicos[t]}</b>: volte à aula <Link to={`/aula/${m.aulas[0]}`}>{D.aulas[m.aulas[0]].titulo}</Link>. {temGerador(t) && <button className="lk" onClick={() => aoPedir(`Quero um exercício de ${D.topicos[t]}`)}>Praticar agora</button>}</li> })}</ul></> : <p>Nenhum assunto com 3 ou mais respostas está abaixo de 70% de acerto.</p>}{er.length > 0 && <><p>Seus erros mais recentes:</p><ul>{er.map((x, i) => <li key={i}>{x.enun}{x.certa ? <> Resposta certa: <b>{x.certa}</b>.</> : null}</li>)}</ul></>}</> }
  if (r.tipo === 'proxima') { const p = proxima(e), a = p && D.aulas[p]; return a ? <p>Siga para <Link to={`/aula/${a.id}`}>{a.titulo}</Link>, em {D.modulos.find((m) => m.id === a.mod)!.nome}. Leva cerca de {a.min} minutos e termina com um teste.</p> : <p>Você concluiu a trilha. Faça um <Link to="/simulados">simulado</Link> com provas antigas.</p> }
  if (r.tipo === 'resolver') { const m = modDoTopico(r.t!)!, a = D.aulas[m.aulas[m.aulas.length - 1]]; return <><p>Vamos por partes, em vez de ir direto à resposta. Escreva no papel:</p><ol><li>Quais são os <b>dados</b> do enunciado e em que ordem devem ser usados?</li><li>Qual <b>algoritmo</b> ou estrutura é pedido? Há alguma escolha a declarar (pivô, convenção do FB, ordem ou grau mínimo)?</li><li>Qual é o <b>primeiro passo</b>? Faça só ele e confira se a estrutura continua válida.</li></ol><p>Depois veja o exemplo resolvido de <Link to={`/aula/${a.id}`}>{a.titulo}</Link>:</p><Trecho aula={a.id} sec="exemplo" /><p>Para conferir cada etapa com os seus dados, use o <Link to="/laboratorio">laboratório</Link>.</p></> }
  if (r.tipo === 'aula') { const a = D.aulas[r.aula!], q = a.secoes[6].blocos.find((b): b is Extract<Bloco, { b: 'q' }> => b.b === 'q'); return <><p>Da aula <Link to={`/aula/${a.id}`}>{a.titulo}</Link>:</p><Trecho aula={a.id} sec={r.sec!} />{sl}{q && <><p><b>Para conferir se ficou claro:</b></p><Exercicio e={q.q} aoResponder={(ok, t) => registrar({ de: 'treino', ref: `professor:${a.id}`, t: a.topico, nota: ok ? 1 : 0, enun: limpa(q.q.enun), resp: limpa(t), certa: limpa(respostaCerta(q.q)), auto: 1 })} /></>}<div className="linha">{r.sec !== 'exemplo' && <button className="btn" onClick={() => aoPedir(`Mostre um exemplo de ${a.titulo}`)}>Ver um exemplo</button>}{r.sec !== 'formal' && <button className="btn" onClick={() => aoPedir(`Qual é a definição formal de ${a.titulo}?`)}>Explicação formal</button>}{temGerador(a.topico) && <button className="btn" onClick={() => aoPedir(`Quero um exercício de ${D.topicos[a.topico]}`)}>Praticar</button>}</div></> }
  return <><p>Não encontrei esse tema nas aulas. No modo local eu reconheço os assuntos da disciplina, como "hashing", "rotação na AVL" ou "método mestre". Tente citar um deles.</p>{sl}</>
}
const Trecho = ({ aula, sec }: { aula: string; sec: string }) => <blockquote className="trecho">{D.aulas[aula].secoes.find((s) => s.id === sec)!.blocos.map((b, i) => (b.b === 'html' ? <Html key={i} h={b.html} /> : b.b === 'aviso' ? <aside key={i} className={`aviso a-${b.tipo}`}><h3>{b.titulo}</h3><Html h={b.html} /></aside> : b.b === 'sim' ? <Tocador key={i} alg={b.alg} p={b.p} compacto /> : null))}</blockquote>
