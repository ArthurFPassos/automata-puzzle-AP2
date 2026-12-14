import { useState } from 'react';
import type { Automaton, AutomatonState, AutomatonTransition, BuildAutomatonActivity } from '@/types';
import { AutomatonViz } from '@/components/AutomatonViz';
import {
  accepts, alphabetOf, counterexample, findNondeterminism, formatWord, initialStateOf, tokenize, withMarks,
} from '@/lib/automaton';
import { FONT_MONO } from '@/styles/tokens';

interface Props {
  activity: BuildAutomatonActivity;
  worldColor: string;
  onResult: (correct: boolean) => void;
  locked: boolean;
}

type Feedback = 'correct' | 'incorrect' | null;

// ─── Conferência ──────────────────────────────────────────────────────────────
// A resposta é comparada com o AFD de referência por equivalência de linguagem:
// não basta acertar os exemplos. Em caso de erro, mostra a menor cadeia que falha.

function checkBuild(activity: BuildAutomatonActivity, built: Automaton): { ok: boolean; message?: string } {
  if (!initialStateOf(built)) return { ok: false, message: 'Marque um estado inicial antes de testar.' };
  const nd = findNondeterminism(built);
  if (nd) {
    return { ok: false, message: `O estado ${nd.from} tem mais de uma seta com "${nd.label}". Num AFD, cada estado tem no máximo uma seta por símbolo.` };
  }
  const alphabet = [...new Set([
    ...(activity.labelPool ?? []),
    ...alphabetOf(activity.solution),
    ...alphabetOf(built),
  ])];
  const ce = counterexample(built, activity.solution, alphabet);
  if (ce === null) return { ok: true };
  const should = accepts(activity.solution, ce);
  return {
    ok: false,
    message: `A cadeia "${formatWord(ce)}" deveria ser ${should ? 'aceita' : 'rejeitada'}, mas o seu autômato a ${should ? 'rejeita' : 'aceita'}.`,
  };
}

function useAttempt(activity: BuildAutomatonActivity, onResult: (correct: boolean) => void) {
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [tested, setTested] = useState<Automaton | null>(null);

  const submit = (built: Automaton) => {
    const result = checkBuild(activity, built);
    setTested(built);
    if (result.ok) {
      setFeedback('correct');
      setMessage(null);
      setTimeout(() => onResult(true), 800);
    } else {
      setFeedback('incorrect');
      setMessage(result.message ?? null);
      onResult(false);
      setTimeout(() => setFeedback(null), 1200);
    }
  };

  return { feedback, message, tested, submit };
}

// ─── Edição de transições (AFD: no máximo uma seta por símbolo) ───────────────

function useTransitionEditor(states: AutomatonState[], initial: AutomatonTransition[], fixedCount: number, max: number) {
  const [transitions, setTransitions] = useState<AutomatonTransition[]>(initial);
  const [pendingFrom, setPendingFrom] = useState<string | null>(null);
  const [pendingLabel, setPendingLabel] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const labelOf = (id: string) => states.find(s => s.id === id)?.label ?? id;

  const cancel = () => {
    setPendingFrom(null);
    setPendingLabel(null);
  };

  const tapState = (id: string) => {
    setNotice(null);
    if (!pendingFrom) {
      setPendingFrom(id);
      return;
    }
    if (!pendingLabel) {
      // tocar de novo na origem cancela; tocar em outro estado troca a origem
      setPendingFrom(id === pendingFrom ? null : id);
      return;
    }
    const existing = transitions.find(t => t.from === pendingFrom && t.label === pendingLabel);
    if (existing) {
      setNotice(existing.to === id
        ? 'Essa transição já existe.'
        : `${labelOf(pendingFrom)} já tem uma seta com "${pendingLabel}" (para ${labelOf(existing.to)}). Num AFD, cada estado tem no máximo uma seta por símbolo: remova a outra primeiro.`);
      cancel();
      return;
    }
    if (transitions.length >= max) {
      setNotice(`Limite de ${max} transições atingido. Remova uma para criar outra.`);
      cancel();
      return;
    }
    setTransitions(prev => [...prev, { from: pendingFrom, to: id, label: pendingLabel }]);
    cancel();
  };

  const pickLabel = (label: string) => {
    if (!pendingFrom) return;
    setPendingLabel(prev => (prev === label ? null : label));
  };

  const remove = (index: number) => {
    if (index < fixedCount) return;
    setNotice(null);
    setTransitions(prev => prev.filter((_, i) => i !== index));
  };

  return { transitions, pendingFrom, pendingLabel, notice, tapState, pickLabel, remove, cancel, labelOf };
}

// ─── Peças de interface compartilhadas ────────────────────────────────────────

function ExamplesPanel({ activity, tested }: { activity: BuildAutomatonActivity; tested: Automaton | null }) {
  const examples = [
    ...(activity.testAccept ?? []).map(s => ({ s, expected: true })),
    ...(activity.testReject ?? []).map(s => ({ s, expected: false })),
  ];
  if (examples.length === 0) return null;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="text-xs text-slate-400" style={{ fontFamily: FONT_MONO }}>
        EXEMPLOS {tested ? '(resultado do último teste)' : '(o resultado aparece ao testar)'}:
      </div>
      <div className="flex flex-wrap gap-2">
        {examples.map(({ s, expected }) => {
          const ok = tested ? accepts(tested, s) === expected : null;
          return (
            <div
              key={`${expected}-${s}`}
              className="px-2 py-1 rounded border text-xs"
              style={{
                fontFamily: FONT_MONO,
                borderColor: ok === null ? '#334155' : ok ? '#34D399' : '#F87171',
                background: ok === null ? '#0A0F1A' : ok ? '#064E3B22' : '#7F1D1D22',
                color: ok === null ? '#CBD5E1' : ok ? '#6EE7B7' : '#FCA5A5',
              }}
            >
              {ok === null ? '•' : ok ? '✓' : '✗'} "{formatWord(tokenize(s))}" {expected ? 'aceitar' : 'rejeitar'}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ModeButtons<T extends string>({
  modes, value, onChange, worldColor,
}: {
  modes: { key: T; label: string }[];
  value: T;
  onChange: (m: T) => void;
  worldColor: string;
}) {
  return (
    <div className="flex gap-1.5" role="group" aria-label="Modo de edição">
      {modes.map(m => (
        <button
          type="button"
          key={m.key}
          onClick={() => onChange(m.key)}
          aria-pressed={value === m.key}
          className="flex-1 py-2 rounded-lg border text-xs font-bold transition-all"
          style={{
            fontFamily: FONT_MONO,
            borderColor: value === m.key ? worldColor : '#334155',
            background: value === m.key ? `${worldColor}22` : '#0A0F1A',
            color: value === m.key ? worldColor : '#CBD5E1',
          }}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}

function Canvas({
  automaton, feedback, worldColor, onStateClick, highlightState,
}: {
  automaton: Automaton;
  feedback: Feedback;
  worldColor: string;
  onStateClick: (id: string) => void;
  highlightState?: string | null;
}) {
  return (
    <div
      className="rounded-2xl border overflow-hidden"
      style={{ borderColor: feedback === 'correct' ? '#34D399' : feedback === 'incorrect' ? '#F87171' : '#1E293B' }}
    >
      <AutomatonViz
        automaton={automaton}
        allowFullscreen
        onStateClick={onStateClick}
        highlightState={highlightState}
        accentColor={worldColor}
      />
    </div>
  );
}

function LabelPicker({
  pool, pendingFrom, pendingLabel, onPick, onCancel, worldColor,
}: {
  pool: string[];
  pendingFrom: string | null;
  pendingLabel: string | null;
  onPick: (label: string) => void;
  onCancel: () => void;
  worldColor: string;
}) {
  return (
    <div className="flex flex-wrap gap-2 items-center">
      <span className="text-xs text-slate-400" style={{ fontFamily: FONT_MONO }}>Símbolo:</span>
      {pool.map(label => (
        <button
          type="button"
          key={label}
          onClick={() => onPick(label)}
          disabled={!pendingFrom}
          aria-pressed={pendingLabel === label}
          className="min-w-10 px-3 py-1.5 rounded-lg border text-sm font-bold transition-all disabled:opacity-40"
          style={{
            fontFamily: FONT_MONO,
            borderColor: pendingLabel === label ? worldColor : `${worldColor}55`,
            background: pendingLabel === label ? `${worldColor}44` : `${worldColor}15`,
            color: worldColor,
          }}
        >
          {label}
        </button>
      ))}
      {pendingFrom && (
        <button
          type="button"
          onClick={onCancel}
          className="px-3 py-1.5 rounded-lg border border-slate-600 text-slate-200 text-xs"
          style={{ fontFamily: FONT_MONO }}
        >
          Cancelar
        </button>
      )}
    </div>
  );
}

function TransitionList({
  transitions, fixedCount, onRemove, labelOf, disabled,
}: {
  transitions: AutomatonTransition[];
  fixedCount: number;
  onRemove: (index: number) => void;
  labelOf: (id: string) => string;
  disabled: boolean;
}) {
  if (transitions.length === 0) return null;
  return (
    <ul className="flex flex-col gap-1 max-h-36 overflow-y-auto">
      {transitions.map((t, i) => (
        <li
          key={`${t.from}-${t.label}-${t.to}`}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900/30 text-xs"
          style={{ fontFamily: FONT_MONO }}
        >
          <span className="text-slate-200 flex-1">
            δ({labelOf(t.from)}, {t.label}) = {labelOf(t.to)}
          </span>
          {i >= fixedCount && !disabled && (
            <button
              type="button"
              onClick={() => onRemove(i)}
              aria-label={`Remover transição de ${labelOf(t.from)} com ${t.label}`}
              className="text-red-300 hover:text-red-200 text-base leading-none px-1"
            >
              ×
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

function StepHint({ text }: { text: string }) {
  return (
    <p className="text-slate-300 text-xs" style={{ fontFamily: FONT_MONO }} aria-live="polite">
      {text}
    </p>
  );
}

function Message({ text, tone }: { text: string; tone: 'error' | 'info' }) {
  return (
    <p
      className={`text-xs text-center ${tone === 'error' ? 'text-red-300' : 'text-amber-200'}`}
      style={{ fontFamily: FONT_MONO }}
      aria-live="polite"
    >
      {tone === 'error' ? '❌ ' : 'ℹ️ '}{text}
    </p>
  );
}

function TestButton({ onClick, disabled, worldColor }: { onClick: () => void; disabled: boolean; worldColor: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="w-full py-3 rounded-xl font-black text-sm transition-all disabled:opacity-30"
      style={{ fontFamily: FONT_MONO, background: `linear-gradient(135deg,${worldColor}CC,${worldColor}88)`, color: '#020817' }}
    >
      ✓ TESTAR AUTÔMATO
    </button>
  );
}

const PARTIAL_NOTE = 'Sem seta para um símbolo, a leitura cai no estado de erro e a cadeia é rejeitada.';

// ─── Estágio 1: marcar inicial e aceitação ───────────────────────────────────

function MarkStatesStage({ activity, worldColor, onResult, locked }: Props) {
  const [initial, setInitial] = useState<string | null>(null);
  const [accept, setAccept] = useState<string[]>([]);
  const [mode, setMode] = useState<'initial' | 'accept'>('initial');
  const { feedback, message, tested, submit } = useAttempt(activity, onResult);
  const busy = locked || feedback !== null;

  const built = withMarks(activity.starter, initial, accept);

  const toggleState = (id: string) => {
    if (busy) return;
    if (mode === 'initial') setInitial(prev => (prev === id ? null : id));
    else setAccept(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  };

  return (
    <div className="flex flex-col gap-3">
      <ModeButtons
        modes={[{ key: 'initial', label: '▶ Estado inicial' }, { key: 'accept', label: '◎ Aceitação' }]}
        value={mode}
        onChange={setMode}
        worldColor={worldColor}
      />
      <Canvas automaton={built} feedback={feedback} worldColor={worldColor} onStateClick={toggleState} />
      <ExamplesPanel activity={activity} tested={tested} />
      {message && <Message text={message} tone="error" />}
      <TestButton onClick={() => submit(built)} disabled={busy || !initial} worldColor={worldColor} />
    </div>
  );
}

// ─── Estágio 2: adicionar transições ─────────────────────────────────────────

function AddTransitionsStage({ activity, worldColor, onResult, locked }: Props) {
  const states = activity.starter.states;
  const fixed = activity.starter.transitions.length;
  const max = activity.maxTransitions ?? Infinity;
  const editor = useTransitionEditor(states, activity.starter.transitions, fixed, max);
  const { feedback, message, tested, submit } = useAttempt(activity, onResult);
  const busy = locked || feedback !== null;
  const built: Automaton = { states, transitions: editor.transitions };

  const step = !editor.pendingFrom
    ? '1. Toque no estado DE ONDE a seta sai.'
    : !editor.pendingLabel
      ? `2. De ${editor.labelOf(editor.pendingFrom)}: escolha o símbolo (ou toque de novo no estado para cancelar).`
      : `3. De ${editor.labelOf(editor.pendingFrom)} com "${editor.pendingLabel}": toque no estado DESTINO.`;

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-2xl px-4 py-3 border border-slate-800 bg-slate-900/50 flex flex-col gap-1">
        <div className="text-xs font-bold" style={{ fontFamily: FONT_MONO, color: worldColor }}>
          📊 TRANSIÇÕES: {editor.transitions.length}{Number.isFinite(max) ? `/${max}` : ''}
        </div>
        <StepHint text={step} />
      </div>
      <Canvas
        automaton={built}
        feedback={feedback}
        worldColor={worldColor}
        onStateClick={id => { if (!busy) editor.tapState(id); }}
        highlightState={editor.pendingFrom}
      />
      <LabelPicker
        pool={activity.labelPool ?? []}
        pendingFrom={editor.pendingFrom}
        pendingLabel={editor.pendingLabel}
        onPick={editor.pickLabel}
        onCancel={editor.cancel}
        worldColor={worldColor}
      />
      {editor.notice && <Message text={editor.notice} tone="info" />}
      <TransitionList
        transitions={editor.transitions}
        fixedCount={fixed}
        onRemove={editor.remove}
        labelOf={editor.labelOf}
        disabled={busy}
      />
      <p className="text-slate-400 text-[11px]">{PARTIAL_NOTE}</p>
      <ExamplesPanel activity={activity} tested={tested} />
      {message && <Message text={message} tone="error" />}
      <TestButton onClick={() => submit(built)} disabled={busy} worldColor={worldColor} />
    </div>
  );
}

// ─── Estágio 3: construção livre ─────────────────────────────────────────────

/** Estados em ziguezague: setas entre estados não vizinhos não atravessam outros estados. */
function layoutStates(activity: BuildAutomatonActivity): AutomatonState[] {
  const base = activity.starter.states;
  const used = new Set(base.map(s => s.id));
  const extras: AutomatonState[] = [];
  let k = 0;
  for (let i = 0; i < (activity.availableStates ?? 4); i++) {
    while (used.has(`q${k}`)) k++;
    const id = `q${k}`;
    used.add(id);
    extras.push({ id, label: id, x: 0, y: 0, isInitial: false, isAccept: false });
  }
  const all = [...base, ...extras];
  const gap = all.length > 1 ? 500 / (all.length - 1) : 0;
  return all.map((s, i) => ({ ...s, x: Math.round(130 + i * gap), y: i % 2 === 0 ? 300 : 170 }));
}

type BuildMode = 'build' | 'mark-initial' | 'mark-accept';

function FullBuildStage({ activity, worldColor, onResult, locked }: Props) {
  const [states, setStates] = useState<AutomatonState[]>(() => layoutStates(activity));
  const [mode, setMode] = useState<BuildMode>('build');
  const max = activity.maxTransitions ?? Infinity;
  const editor = useTransitionEditor(states, [], 0, max);
  const { feedback, message, tested, submit } = useAttempt(activity, onResult);
  const busy = locked || feedback !== null;
  const built: Automaton = { states, transitions: editor.transitions };

  const handleStateClick = (id: string) => {
    if (busy) return;
    if (mode === 'mark-initial') {
      setStates(prev => prev.map(s => ({ ...s, isInitial: s.id === id ? !s.isInitial : false })));
    } else if (mode === 'mark-accept') {
      setStates(prev => prev.map(s => (s.id === id ? { ...s, isAccept: !s.isAccept } : s)));
    } else {
      editor.tapState(id);
    }
  };

  const step = mode === 'mark-initial'
    ? 'Toque no estado inicial (só pode haver um).'
    : mode === 'mark-accept'
      ? 'Toque nos estados para marcar ou desmarcar a aceitação.'
      : !editor.pendingFrom
        ? '1. Toque no estado de ORIGEM da seta.'
        : !editor.pendingLabel
          ? `2. De ${editor.pendingFrom}: escolha o símbolo (ou toque de novo no estado para cancelar).`
          : `3. De ${editor.pendingFrom} com "${editor.pendingLabel}": toque no estado DESTINO.`;

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-2xl px-4 py-3 border border-slate-800 bg-slate-900/50 flex flex-col gap-1">
        <div className="text-xs font-bold" style={{ fontFamily: FONT_MONO, color: worldColor }}>
          🏗️ CONSTRUÇÃO LIVRE · {editor.transitions.length}{Number.isFinite(max) ? `/${max}` : ''} transições
        </div>
        <StepHint text={step} />
      </div>

      <ModeButtons
        modes={[
          { key: 'build', label: '→ Transição' },
          { key: 'mark-initial', label: '▶ Inicial' },
          { key: 'mark-accept', label: '◎ Aceitação' },
        ]}
        value={mode}
        onChange={m => { setMode(m); editor.cancel(); }}
        worldColor={worldColor}
      />

      <Canvas
        automaton={built}
        feedback={feedback}
        worldColor={worldColor}
        onStateClick={handleStateClick}
        highlightState={mode === 'build' ? editor.pendingFrom : null}
      />

      {mode === 'build' && (
        <LabelPicker
          pool={activity.labelPool ?? []}
          pendingFrom={editor.pendingFrom}
          pendingLabel={editor.pendingLabel}
          onPick={editor.pickLabel}
          onCancel={editor.cancel}
          worldColor={worldColor}
        />
      )}
      {editor.notice && <Message text={editor.notice} tone="info" />}
      <TransitionList
        transitions={editor.transitions}
        fixedCount={0}
        onRemove={editor.remove}
        labelOf={editor.labelOf}
        disabled={busy}
      />
      <p className="text-slate-400 text-[11px]">{PARTIAL_NOTE}</p>
      <ExamplesPanel activity={activity} tested={tested} />
      {message && <Message text={message} tone="error" />}
      <TestButton
        onClick={() => submit(built)}
        disabled={busy || !states.some(s => s.isInitial)}
        worldColor={worldColor}
      />
    </div>
  );
}

// ─── Componente principal ────────────────────────────────────────────────────

export function BuildAutomatonActivityView(props: Props) {
  const { activity, worldColor } = props;

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-2xl px-4 py-3 border border-slate-800 bg-slate-900/50">
        <div className="text-xs font-bold mb-1" style={{ fontFamily: FONT_MONO, color: worldColor }}>
          🏗️ CONSTRUÇÃO DE AUTÔMATO
        </div>
        <p className="text-white text-sm font-medium leading-relaxed">{activity.instruction}</p>
        <div className="mt-2 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700">
          <span className="text-xs text-slate-300" style={{ fontFamily: FONT_MONO }}>L = </span>
          <span className="text-xs font-bold text-amber-300" style={{ fontFamily: FONT_MONO }}>
            {activity.languageDescription}
          </span>
        </div>
      </div>

      {activity.stage === 'mark-states' && <MarkStatesStage {...props} />}
      {activity.stage === 'add-transitions' && <AddTransitionsStage {...props} />}
      {activity.stage === 'full-build' && <FullBuildStage {...props} />}
    </div>
  );
}
