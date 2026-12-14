import type { Activity } from '@/types';

/** Atividades que desenham o próprio diagrama: a tela da fase não repete o desenho. */
export function activityHasOwnDiagram(activity: Activity): boolean {
  if (activity.type === 'quiz') return !!activity.showTable;
  return activity.type !== 'match' && activity.type !== 'order';
}
