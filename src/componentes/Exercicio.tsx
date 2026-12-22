import { FormEvent, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { lerGrafo } from '../algoritmos/tipos'
import { Exercicio as Ex, corrige, respostaCerta } from '../nucleo/exercicio'
import { gerar } from '../nucleo/geradores'
import { registrar } from '../nucleo/estado'
import { D } from '../nucleo/dados'
import { paraUrl } from './Simulador'
import { Desenho, posicoes } from './Viz'
import { Linha } from './ui'

export function FiguraGrafo({ g, dir, pesos }: { g: string; dir: boolean; pesos: boolean }) {
  const { vs, as } = useMemo(() => lerGrafo(g), [g]), pos = useMemo(() => posicoes(vs, as, vs.includes('t') && vs.includes('s'), 460, 260), [vs, as])
  return <div className="fig-g"><Desenho vs={vs} as={as} dir={dir} rot={(i) => (pesos ? String(as[i].p).replace('-', '−') : '')} pos={pos} W={460} H={260} /></div>
}
/** modo "aprender": dá uma segunda chance com pista antes de mostrar a resposta. modo "avaliar": corrige na primeira. */
export default function Exercicio({ e, modo = 'aprender', aoResponder }: { e: Ex; modo?: 'aprender' | 'avaliar'; aoResponder?: (certo: boolean, resp: string) => void }) {
  const [r, setR] = useState<string>(''), [fase, setFase] = useState<'livre' | 'dica' | 'certo' | 'errado'>('livre'), [pista, setPista] = useState(false)
  const fim = fase === 'certo' || fase === 'errado'
  const responder = (v: string) => {
    if (fim || !v.trim()) return; const ok = corrige(e, v), texto = e.tipo === 'op' ? e.ops![Number(v)] : v
    if (fase === 'livre') aoResponder?.(ok, texto)
    setFase(ok ? 'certo' : modo === 'aprender' && fase === 'livre' ? 'dica' : 'errado')
  }
  return (
    <div className={`ex ${fim ? `ex-${fase}` : ''}`}>
      <div className="ex-en"><Linha h={rico(e.enun)} /></div>
      {e.codigo && <pre className="cod">{e.codigo}</pre>}
      {e.grafo && <FiguraGrafo {...e.grafo} />}
      {e.tipo === 'op' ? (
        <div className="ops" role="group" aria-label="Alternativas">{e.ops!.map((o, i) => <button key={i} disabled={fim} className={`op ${r === String(i) ? 'sel' : ''} ${fim && i === e.certa ? 'op-ok' : ''} ${fim && r === String(i) && i !== e.certa ? 'op-er' : ''}`} onClick={() => { setR(String(i)); responder(String(i)) }}><Linha h={rico(o)} /></button>)}</div>
      ) : (
        <form className="resp" onSubmit={(ev: FormEvent) => { ev.preventDefault(); responder(r) }}><input value={r} onChange={(ev) => setR(ev.target.value)} disabled={fim} aria-label="Sua resposta" placeholder="Sua resposta" autoComplete="off" /><button className="btn forte" disabled={fim || !r.trim()}>Responder</button></form>
      )}
      <div aria-live="polite">
        {fase === 'dica' && <div className="ret ret-d"><b>Ainda não.</b> <Linha h={e.dica ? rico(e.dica) : 'Refaça o raciocínio no papel, um passo por vez, e compare com o exemplo resolvido. Você tem mais uma tentativa.'} /></div>}
        {pista && fase === 'livre' && e.dica && <div className="ret ret-d"><b>Pista.</b> <Linha h={rico(e.dica)} /></div>}
        {fim && <div className={`ret ret-${fase}`}><b>{fase === 'certo' ? 'Certo.' : <>A resposta é <Linha h={rico(respostaCerta(e))} />.</>}</b> <Linha h={rico(e.exp)} />{e.sim && <> <Link to={paraUrl(e.sim.alg, e.sim.p)}>Ver passo a passo no laboratório</Link></>}</div>}
      </div>
      {fase === 'livre' && e.dica && modo === 'aprender' && !pista && <button className="lk" onClick={() => setPista(true)}>Preciso de uma pista</button>}
    </div>
  )
}
/** Exercícios gerados usam `código` e x^y simples no texto. */
export const rico = (s: string) => (/<\w/.test(s) ? s : s.replace(/&(?!\w+;)/g, '&amp;').replace(/<(?!\/?\w)/g, '&lt;').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\^\(([^)]+)\)/g, '<sup>$1</sup>').replace(/\^([\w]+)/g, '<sup>$1</sup>'))

export function Treino({ t, de = 'treino', refe }: { t: string; de?: 'treino' | 'fixacao'; refe?: string }) {
  const [k, setK] = useState(0), e = useMemo(() => gerar(t), [t, k]), [resp, setResp] = useState(false) // eslint-disable-line
  return (
    <section className="treino"><header><h4>Treino com dados novos</h4><p>{D.topicos[t]}: exercício gerado e corrigido pela plataforma.</p></header>
      <Exercicio key={k} e={e} aoResponder={(ok, r) => { setResp(true); registrar({ de, ref: refe ?? `treino:${t}`, t, nota: ok ? 1 : 0, enun: e.enun, resp: r, certa: respostaCerta(e), auto: 1 }) }} />
      <button className="btn" onClick={() => { setK(k + 1); setResp(false) }}>{resp ? 'Gerar outro' : 'Trocar exercício'}</button>
    </section>
  )
}
