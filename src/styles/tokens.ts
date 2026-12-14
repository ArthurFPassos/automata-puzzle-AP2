export const FONT_MONO = "'Space Mono', 'Courier New', monospace";
export const FONT_SANS = "'Outfit', 'Segoe UI', sans-serif";

export const COLOR = {
  base:       '#020817',
  card:       '#0F172A',
  card2:      '#0A0F1A',
  border:     '#1E293B',
  borderMid:  '#334155',
  /** Só para bordas e ícones desativados (contraste baixo para texto). */
  muted:      '#475569',
  /** Texto secundário: contraste de 7:1 sobre o fundo. */
  dim:        '#94A3B8',
  white:      '#F8FAFC',
};

export const STATE_COLORS = {
  normal:  { fill: '#1E3A8A', stroke: '#3B82F6' },
  accept:  { fill: '#064E3B', stroke: '#34D399' },
  error:   { fill: '#7F1D1D', stroke: '#F87171' },
  active:  { fill: '#B45309', stroke: '#FCD34D' },
};

export const EDGE_COLORS = {
  base:      '#64748B',
  label:     '#CBD5E1',
  correct:   '#34D399',
  incorrect: '#F87171',
  initial:   '#94A3B8',
};

export const SVG = {
  R: 34,            // raio do estado
  LOOP_R: 22,       // raio do laço
  CURVE_OFFSET: 42, // curvatura das setas de ida e volta
};
