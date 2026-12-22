import { ReactNode, useState } from 'react'
import { pdf } from '../nucleo/dados'
import { SITE } from '../nucleo/site'
const I: Record<string, string> = {
  inicio: 'M4 11 12 4l8 7v9h-5v-6H9v6H4z', trilha: 'M6 5a2 2 0 1 0 0 .01M18 9a2 2 0 1 0 0 .01M8 19a2 2 0 1 0 0 .01M8 5.6l8 2.8M17 11l-7.6 6.6', lab: 'M9 3h6M10 3v6L5 19a1.5 1.5 0 0 0 1.4 2h11.2a1.5 1.5 0 0 0 1.4-2L14 9V3M7.5 15h9', questoes: 'M5 4h14v16H5zM8.5 9h7M8.5 13h7M8.5 17h4', simulado: 'M12 7v5l3.5 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
  professor: 'M4 5h16v11H10l-4 4v-4H4zM8 9.5h8M8 12.5h5', revisao: 'M8 4h11v13H8zM5 8v12h11', progresso: 'M5 20V11M12 20V4M19 20v-6', caderno: 'M6 3h12v18H6zM10 3v18M13 8h2.5M13 12h2.5', ajustes: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', menu: 'M4 7h16M4 12h16M4 17h16', fechar: 'M6 6l12 12M18 6 6 18', certo: 'M5 12.5 10 17 19 7', cadeado: 'M7 11V8a5 5 0 0 1 10 0v3M5.5 11h13v9h-13z',
  play: 'M8 5v14l11-7z', pausa: 'M8 5v14M16 5v14', prox: 'M9 5l7 7-7 7', ant: 'M15 5l-7 7 7 7', ini: 'M7 5v14M18 5l-8 7 8 7', estrela: 'm12 4 2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8-5 2.8 1.1-5.5L4 9.700l5.600-.7z', pdf: 'M7 3h7l4 4v14H7zM14 3v4h4', mais: 'M12 5v14M5 12h14', lixo: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13',
}
export const Icone = ({ n, t = 20, cheio }: { n: string; t?: number; cheio?: boolean }) => <svg width={t} height={t} viewBox="0 0 24 24" fill={cheio ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={I[n]} /></svg>
export const Html = ({ h, className }: { h: string; className?: string }) => <div className={className ?? 'texto'} dangerouslySetInnerHTML={{ __html: h }} />
export const Linha = ({ h }: { h: string }) => <span dangerouslySetInnerHTML={{ __html: h }} />
export const Barra = ({ v, rot }: { v: number; rot: string }) => <div className="barra" role="progressbar" aria-label={rot} aria-valuenow={Math.round(v * 100)} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${v * 100}%` }} /></div>
export const Titulo = ({ t, sub, acao }: { t: string; sub?: ReactNode; acao?: ReactNode }) => <header className="titulo"><div><h1>{t}</h1>{sub && <p>{sub}</p>}</div>{acao}</header>
export const Vazio = ({ t, children }: { t: string; children?: ReactNode }) => <div className="vazio"><h3>{t}</h3>{children}</div>
export function Confirma({ rot, pergunta, aoSim, className = 'btn' }: { rot: ReactNode; pergunta: string; aoSim: () => void; className?: string }) {
  const [a, s] = useState(false)
  return a ? <span className="confirma" role="alertdialog" aria-label={pergunta}>{pergunta} <button className="btn perigo" onClick={() => { s(false); aoSim() }}>Sim</button><button className="btn" onClick={() => s(false)}>Não</button></span> : <button className={className} onClick={() => s(true)}>{rot}</button>
}
/** Link para o PDF original. No site publicado os PDFs não existem, então fica só a citação. */
export const LinkPdf = ({ arq, pag, children }: { arq: string; pag?: number; children: ReactNode }) => (SITE ? <span title="O PDF não faz parte do site">{children}</span> : <a href={pdf(arq, pag)} target="_blank" rel="noreferrer">{children}</a>)
