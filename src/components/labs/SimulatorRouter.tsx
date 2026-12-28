import type { SimEngineId } from '../../data/types';
import { RegressionLab } from './RegressionLab';
import { ClassificationLab } from './ClassificationLab';
import { TreeEnsembleLab } from './TreeEnsembleLab';
import { ClusteringLab } from './ClusteringLab';
import { DendrogramLab } from './DendrogramLab';
import { ProjectionLab } from './ProjectionLab';
import { NeuralNetLab } from './NeuralNetLab';
import { ConvolutionLab } from './ConvolutionLab';
import { SequenceGraphLab } from './SequenceGraphLab';
import { AttentionLab } from './AttentionLab';
import { GenerativeLab } from './GenerativeLab';
import { ReinforcementLab } from './ReinforcementLab';

export function SimulatorRouter({ engine }: { engine: SimEngineId }) {
  switch (engine) {
    case 'linear-regression':
    case 'ridge-lasso':
      return <RegressionLab mode={engine} />;
    case 'logistic-regression':
    case 'svm':
    case 'knn':
    case 'naive-bayes':
      return <ClassificationLab mode={engine} />;
    case 'decision-tree':
    case 'random-forest':
    case 'gradient-boosting':
      return <TreeEnsembleLab mode={engine} />;
    case 'kmeans':
    case 'dbscan':
    case 'gmm':
      return <ClusteringLab mode={engine} />;
    case 'hierarchical':
      return <DendrogramLab />;
    case 'pca':
    case 'tsne-umap':
      return <ProjectionLab mode={engine} />;
    case 'mlp':
      return <NeuralNetLab />;
    case 'cnn':
      return <ConvolutionLab />;
    case 'rnn-lstm':
    case 'gnn':
      return <SequenceGraphLab mode={engine} />;
    case 'transformer':
    case 'llm':
    case 'mamba-ssm':
    case 'moe':
      return <AttentionLab mode={engine} />;
    case 'vae':
    case 'gan':
    case 'diffusion':
      return <GenerativeLab mode={engine} />;
    case 'dqn':
    case 'ppo':
      return <ReinforcementLab mode={engine} />;
  }
}
