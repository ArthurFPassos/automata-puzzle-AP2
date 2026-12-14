import type { Automaton } from '@/types';
import { alphabetOf } from '@/lib/automaton';
import { FONT_MONO } from '@/styles/tokens';

interface Props {
  automaton: Automaton;
  accentColor: string;
}

/** Tabela de transição: linhas = estados, colunas = símbolos, células = δ(estado, símbolo). */
export function TransitionTable({ automaton, accentColor }: Props) {
  const alphabet = alphabetOf(automaton);
  const labelOf = (id: string) => automaton.states.find(s => s.id === id)?.label ?? id;

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/40 overflow-x-auto">
      <table className="w-full text-sm text-center" style={{ fontFamily: FONT_MONO }}>
        <caption className="sr-only">
          Tabela de transição: cada linha é um estado, cada coluna é um símbolo lido.
        </caption>
        <thead>
          <tr className="border-b border-slate-800">
            <th scope="col" className="px-4 py-2 text-slate-400 font-bold">δ</th>
            {alphabet.map(a => (
              <th key={a} scope="col" className="px-4 py-2 font-bold" style={{ color: accentColor }}>
                {a}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {automaton.states.map(s => (
            <tr key={s.id} className="border-b border-slate-800/60 last:border-0">
              <th scope="row" className="px-4 py-2 text-left text-white font-bold whitespace-nowrap">
                <span className="inline-block w-10 text-slate-300">
                  {s.isInitial ? '→' : ''}
                  {s.isAccept ? '*' : ''}
                </span>
                {s.label}
              </th>
              {alphabet.map(a => {
                const to = automaton.transitions.find(t => t.from === s.id && t.label === a)?.to;
                return (
                  <td key={a} className="px-4 py-2 text-slate-200">
                    {to ? labelOf(to) : <span className="text-slate-400">—</span>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="px-4 py-2 text-[11px] text-slate-400 border-t border-slate-800" style={{ fontFamily: FONT_MONO }}>
        → estado inicial · * estado de aceitação · — sem transição (a cadeia é rejeitada)
      </p>
    </div>
  );
}
