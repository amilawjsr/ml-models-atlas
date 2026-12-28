# ML Models Visual Atlas

An interactive, mobile-first visual field guide explaining **28 canonical machine learning models across 7 paradigms** using live **D3.js** simulations, **Input → Mechanics → Output** data flows, color-coded **KaTeX** equations, everyday analogies, and clear **Can Solve vs Cannot Solve** limits.

## What's Inside

- **7 Paradigms, 28 Models**:
  1. **Supervised — Linear & Margin**: Linear Regression, Ridge & Lasso, Logistic Regression, SVM (RBF Kernel)
  2. **Supervised — Trees, Neighbors & Bayes**: Decision Tree (CART), Random Forest, Gradient Boosted Trees (XGBoost), k-NN, Naive Bayes
  3. **Unsupervised — Clustering & Projection**: k-Means, DBSCAN, Hierarchical Clustering (Dendrogram), PCA, t-SNE & UMAP, GMM
  4. **Deep Learning — Core Architectures**: MLP, CNN, RNN & LSTM, GNN
  5. **Sequence, Attention & Foundation**: Transformer (Self-Attention), LLM (GPT), Mamba / SSM, Mixture of Experts (MoE)
  6. **Generative & Representation**: Autoencoder & VAE, GAN, Diffusion & Flow Matching
  7. **Reinforcement Learning**: Q-Learning / DQN (playable 5×5 Gridworld), Policy Gradient & PPO (RLHF)
- **12 Bespoke Interactive Labs** (tap to add points, drag cutoffs, flip `"tired"` ↔ `"wide"` attention arcs, train Q-learning episodes live, denoise particles, draw on a 6×6 CNN grid, and more)
- **Problem → Model Finder**: 3-tap interactive recommendation wizard
- **Compare Any 2 Models**: Grouped trade-off bars, equations, input/output shapes, and limits
- **Mobile-First & Accessible**: Generous fluid typography respecting OS text scaling, light & dark modes, scroll-snap swipeable drawer, bottom Prev/All/Next bar, zero horizontal overflow

## Tech Stack

- React 19 + TypeScript + Vite 6
- D3.js v7 (Taxonomy tree, Voronoi diagrams, dendrograms, regression/loss curves, attention arcs)
- KaTeX (color-coded visual mathematical equations)
- Layered Vanilla CSS (`@layer`, `light-dark()`, `clamp()`, container-friendly grids, forced-colors support)
- Deployed on **Cloudflare Pages**

## Local Development

```bash
npm install
npm run dev
npm run typecheck
npm run build
```
