import type { Achievement, Level, ProgressMap } from '@/types';
import { ALL_LEVELS } from '@/data/levels';

const done = (p: ProgressMap, id: number) => !!p[id]?.completed;
const worldDone = (p: ProgressMap, world: number) =>
  ALL_LEVELS.filter(l => l.world === world).every(l => done(p, l.id));
const firstId = (pred: (l: Level) => boolean) => ALL_LEVELS.find(pred)?.id ?? -1;

// fases-marco calculadas a partir dos dados, para os textos nunca ficarem desatualizados
const FIRST_BUILD = firstId(l => l.activity.type === 'build-automaton');
const FIRST_FREE_BUILD = firstId(l => l.activity.type === 'build-automaton' && l.activity.stage === 'full-build');
const FINAL = ALL_LEVELS[ALL_LEVELS.length - 1].id;

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first',    emoji: '🌟', title: 'Primeiro Passo',         desc: 'Complete sua primeira fase',                                  req: p => ALL_LEVELS.some(l => done(p, l.id)) },
  { id: 'world1',   emoji: '🔵', title: 'Fundamentos Sólidos',    desc: 'Complete todas as fases do Mundo 1',                          req: p => worldDone(p, 1) },
  { id: 'world2',   emoji: '⚡', title: 'Raciocínio Afiado',      desc: 'Complete todas as fases do Mundo 2',                          req: p => worldDone(p, 2) },
  { id: 'world3',   emoji: '🏗️', title: 'Arquiteto de Autômatos', desc: 'Complete todas as fases do Mundo 3',                          req: p => worldDone(p, 3) },
  { id: 'all',      emoji: '🏆', title: 'Campeão dos Autômatos',  desc: `Complete todas as ${ALL_LEVELS.length} fases`,                req: p => ALL_LEVELS.every(l => done(p, l.id)) },
  { id: 'nohint',   emoji: '🧠', title: 'Sem Ajuda!',             desc: 'Complete 5 fases sem usar dica',                              req: p => ALL_LEVELS.filter(l => p[l.id]?.noHint).length >= 5 },
  { id: 'perfect',  emoji: '💎', title: 'Perfeccionista',         desc: 'Conquiste 3 estrelas em 10 fases',                            req: p => ALL_LEVELS.filter(l => p[l.id]?.stars === 3).length >= 10 },
  { id: 'builder1', emoji: '🔧', title: 'Construtor Iniciante',   desc: `Complete a primeira fase de construção (fase ${FIRST_BUILD})`, req: p => done(p, FIRST_BUILD) },
  { id: 'builder2', emoji: '🏛️', title: 'Arquiteto',              desc: `Complete a primeira construção livre (fase ${FIRST_FREE_BUILD})`, req: p => done(p, FIRST_FREE_BUILD) },
  { id: 'final',    emoji: '🎓', title: 'Mestre dos Autômatos',   desc: `Complete o Grande Desafio Final (fase ${FINAL})`,             req: p => done(p, FINAL) },
];

export const unlockedAchievementIds = (p: ProgressMap): string[] =>
  ACHIEVEMENTS.filter(a => a.req(p)).map(a => a.id);
