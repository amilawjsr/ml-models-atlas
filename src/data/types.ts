export type ParadigmId =
  | 'supervised-linear'
  | 'supervised-trees'
  | 'unsupervised'
  | 'deep-core'
  | 'sequence-llm'
  | 'generative'
  | 'reinforcement';

export type SimEngineId =
  | 'linear-regression'
  | 'ridge-lasso'
  | 'logistic-regression'
  | 'svm'
  | 'decision-tree'
  | 'random-forest'
  | 'gradient-boosting'
  | 'knn'
  | 'naive-bayes'
  | 'kmeans'
  | 'dbscan'
  | 'hierarchical'
  | 'pca'
  | 'tsne-umap'
  | 'gmm'
  | 'mlp'
  | 'cnn'
  | 'rnn-lstm'
  | 'gnn'
  | 'transformer'
  | 'llm'
  | 'mamba-ssm'
  | 'moe'
  | 'vae'
  | 'gan'
  | 'diffusion'
  | 'dqn'
  | 'ppo';

export type DataTypeTag = 'tabular' | 'image' | 'text' | 'graph' | 'audio-series' | 'environment';
export type GoalTag = 'predict-number' | 'classify' | 'group-compress' | 'generate' | 'decide-act';
export type PriorityTag = 'explainable' | 'fast-small' | 'max-accuracy' | 'scale-modern';

export interface Paradigm {
  id: ParadigmId;
  name: string;
  shortName: string;
  tagline: string;
  learningSignal: string;
  cssVar: string;
  order: number;
}

export interface PipelineStep {
  step: number;
  title: string;
  action: string;
  visualHint: string;
}

export interface PipelineSpec {
  input: {
    label: string;
    concreteExample: string;
    shape: string;
    visualTokens: string[];
  };
  mechanics: PipelineStep[];
  output: {
    label: string;
    concreteExample: string;
    meaning: string;
  };
}

export interface MathTerm {
  id: string;
  symbol: string;
  color: string;
  name: string;
  plainMeaning: string;
  analogy: string;
}

export interface MathSpec {
  latex: string;
  plainSummary: string;
  terms: MathTerm[];
  workedExample: {
    setup: string;
    steps: string[];
    result: string;
  };
}

export interface ModelMetrics {
  dataNeed: 1 | 2 | 3 | 4 | 5;
  interpretability: 1 | 2 | 3 | 4 | 5;
  speed: 1 | 2 | 3 | 4 | 5;
  nonlinearity: 1 | 2 | 3 | 4 | 5;
  scalability: 1 | 2 | 3 | 4 | 5;
}

export interface ModelSpec {
  id: string;
  name: string;
  shortName: string;
  year: number;
  paradigm: ParadigmId;
  simEngine: SimEngineId;
  tagline: string;
  coreQuestion: string;
  analogy: string;
  dataTypes: DataTypeTag[];
  goals: GoalTag[];
  priorities: PriorityTag[];
  pipeline: PipelineSpec;
  math: MathSpec;
  canSolve: string[];
  cannotSolve: string[];
  metrics: ModelMetrics;
  relatedIds: string[];
}
