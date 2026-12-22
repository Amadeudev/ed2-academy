import { SITE } from '../nucleo/site'
import { Link } from 'react-router-dom'
import { D, NIVEL, Questao } from '../nucleo/dados'
import { comMatricula } from '../nucleo/matricula'
import { useEstado } from '../nucleo/estado'
import { paraUrl } from './Simulador'
import { Html, Icone, Linha, LinkPdf } from './ui'

export const opcoes = (q: Questao): string[] => { const o = q.obj!; if (o.tipo === 'vf') return o.gab.split('').map((_, i) => String(i + 1)); if (/^\d/.test(o.gab)) return ['1', '2', '3', '4', '5']; const s = [...q.st.matchAll(/(?:^|\s)\(?([a-eA-E])\)\s/gm)].map((m) => m[1].toLowerCase()); const n = Math.max(o.gab.charCodeAt(o.gab.length - 1) - 96, ...s.map((x) => x.charCodeAt(0) - 96)); return Array.from({ length: n }, (_, i) => String.fromCharCode(97 + i)) }
/** VF vale por item; múltipla escolha vale tudo ou nada. */
export function notaObj(q: Questao, r: string): number { const g = q.obj!.gab; if (q.obj!.tipo === 'vf') return g.split('').filter((c, i) => r[i] === c).length / g.length; return r.split('').sort().join('') === g ? 1 : 0 }
export const gabarito = (q: Questao) => (q.obj!.tipo === 'vf' ? q.obj!.gab.split('').map((c, i) => `${i + 1}${c}`).join(' ') : q.obj!.gab.split('').join(', '))

export function Enunciado({ q }: { q: Questao }) {
  return <>
    <Html h={q.html} className="texto enun" />
    {q.figHtml && <aside className="figura"><h4>Figura, descrita em texto</h4><Html h={q.figHtml} /><LinkPdf arq={q.pdf} pag={q.pg[0]}>{SITE ? `Figura original: ${q.pdf}, página ${q.pg[0]}` : 'Ver a figura original no PDF'}</LinkPdf></aside>}
    {q.notas.length > 0 && <aside className="aviso a-slide"><h4>Sobre esta questão</h4>{q.notas.map((n, i) => <p key={i}>{n}</p>)}</aside>}
  </>
}
export const Etiquetas = ({ q }: { q: Questao }) => <p className="etq"><span>{q.t.map((t) => D.topicos[t] ?? t).join(', ')}</span><span title="Estimada pela plataforma a partir do tipo de tarefa">Dificuldade estimada: {NIVEL[q.niv].toLowerCase()}</span><span className={`rel r${q.rel[0]}`}>Confiabilidade {q.rel.toLowerCase()}</span></p>
export function Objetiva({ q, r, mudar, fim }: { q: Questao; r: string; mudar: (r: string) => void; fim?: boolean }) {
  const o = q.obj!, ops = opcoes(q)
  if (o.tipo === 'vf') return <div className="vf" role="group" aria-label="Verdadeiro ou falso">{ops.map((n, i) => <div key={n} className={fim ? (r[i] === o.gab[i] ? 'op-ok' : 'op-er') : ''}><span>{n}</span>{['V', 'F'].map((x) => <button key={x} disabled={fim} aria-pressed={r[i] === x} aria-label={`Item ${n}: ${x === 'V' ? 'verdadeiro' : 'falso'}`} className={r[i] === x ? 'sel' : ''} onClick={() => mudar(ops.map((_, j) => (j === i ? x : r[j] ?? ' ')).join(''))}>{x}</button>)}{fim && r[i] !== o.gab[i] && <b>{o.gab[i]}</b>}</div>)}</div>
  return <div className="mc" role="group" aria-label={o.tipo === 'mm' ? 'Marque todas as corretas' : 'Alternativas'}>{o.tipo === 'mm' && <small>Pode haver mais de uma.</small>}{ops.map((l) => <button key={l} disabled={fim} aria-pressed={r.includes(l)} className={`${r.includes(l) ? 'sel' : ''} ${fim && o.gab.includes(l) ? 'op-ok' : fim && r.includes(l) ? 'op-er' : ''}`} onClick={() => mudar(o.tipo === 'mm' ? (r.includes(l) ? r.replace(l, '') : r + l) : l)}>{l}</button>)}</div>
}
export const completa = (q: Questao, r: string) => (q.obj!.tipo === 'vf' ? r.length === q.obj!.gab.length && !r.includes(' ') : !!r)
export function Resolucao({ q }: { q: Questao }) {
  const e = useEstado()
  return <>
    {q.duvida && <div className="ret ret-d"><b>Sem resposta segura.</b> {q.duvida}</div>}
    {q.obj && <div className="ret ret-certo"><b>Resolução elaborada pela plataforma: {gabarito(q)}.</b> <Linha h={q.obj.expHtml} /></div>}
    {q.sim && <div className="sims"><p>{q.obj ? 'Confira também' : 'Resolução calculada: confira'} cada etapa no laboratório, já com os dados da questão.</p><div className="linha">{q.sim.map((s, i) => <Link key={i} className="btn" to={paraUrl(s.alg, comMatricula(s.p, e.perfil.matricula))} target="_blank"><Icone n="lab" t={18} />{s.rot || 'Abrir no laboratório'}</Link>)}</div></div>}
    {!q.obj && !q.sim && !q.duvida && <p>Esta questão ainda não tem resolução na plataforma. Resolva, compare com a aula do assunto e, se possível, confirme com o professor ou o monitor.</p>}
  </>
}
