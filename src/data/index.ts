import { PARADIGMS } from './paradigms';
import { SUPERVISED_MODELS } from './models-supervised';
import { UNSUPERVISED_MODELS } from './models-unsupervised';
import { DEEP_MODELS } from './models-deep';
import { GEN_RL_MODELS } from './models-gen-rl';
import type { DataTypeTag, GoalTag, ModelSpec, Paradigm, ParadigmId, PriorityTag } from './types';

export * from './types';
export { PARADIGMS };

export const MODELS: ModelSpec[] = [
  ...SUPERVISED_MODELS,
  ...UNSUPERVISED_MODELS,
  ...DEEP_MODELS,
  ...GEN_RL_MODELS,
];

export const MODEL_MAP: Record<string, ModelSpec> = Object.fromEntries(
  MODELS.map((m) => [m.id, m]),
);

export const PARADIGM_MAP: Record<ParadigmId, Paradigm> = Object.fromEntries(
  PARADIGMS.map((p) => [p.id, p]),
) as Record<ParadigmId, Paradigm>;

export function getModelsByParadigm(paradigmId: ParadigmId): ModelSpec[] {
  return MODELS.filter((m) => m.paradigm === paradigmId);
}

export function getNextPrevModels(id: string): { prev: ModelSpec; next: ModelSpec } {
  const idx = MODELS.findIndex((m) => m.id === id);
  if (idx === -1) {
    return { prev: MODELS[MODELS.length - 1], next: MODELS[0] };
  }
  return {
    prev: MODELS[(idx - 1 + MODELS.length) % MODELS.length],
    next: MODELS[(idx + 1) % MODELS.length],
  };
}

export interface Recommendation {
  model: ModelSpec;
  score: number;
  reason: string;
}

export function recommendModels(
  dataType: DataTypeTag,
  goal: GoalTag,
  priority: PriorityTag,
): Recommendation[] {
  const scored = MODELS.map((model) => {
    let score = 0;
    const hits: string[] = [];
    if (model.dataTypes.includes(dataType)) {
      score += 4;
      hits.push(`built for ${dataType.replace('-', '/')} data`);
    }
    if (model.goals.includes(goal)) {
      score += 5;
      hits.push(`excels at ${goal.replace('-', ' ')}`);
    }
    if (model.priorities.includes(priority)) {
      score += 3;
      hits.push(`matches ${priority.replace('-', ' ')} priority`);
    }
    // Slight domain realism bonuses
    if (dataType === 'tabular' && goal === 'classify' && model.id === 'gradient-boosting') score += 1.5;
    if (dataType === 'tabular' && goal === 'predict-number' && model.id === 'gradient-boosting') score += 1.5;
    if (dataType === 'image' && goal === 'generate' && model.id === 'diffusion') score += 2;
    if (dataType === 'text' && goal === 'generate' && model.id === 'llm') score += 2;
    if (dataType === 'graph' && model.id === 'gnn') score += 3;
    if (dataType === 'environment' && goal === 'decide-act' && model.id === 'ppo') score += 1.5;

    const reason =
      hits.length > 0
        ? hits.map((h, i) => (i === 0 ? h[0].toUpperCase() + h.slice(1) : h)).join(' · ') + '.'
        : model.tagline;

    return { model, score, reason };
  });

  return scored.sort((a, b) => b.score - a.score).slice(0, 5);
}
