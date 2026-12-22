// Projects with an architecture diagram in the Architecture drawer
// (src/data/architecture.json, same order; scripts/check-anatomy.js keeps the
// two in step). The data and the drawer load on demand: hover or focus on
// any "#anatomy-<repo>" link prefetches.
export const ANATOMY = [
  "rollouts-plugin-metric-sequential",
  "vpa-recommender-oom-budget",
  "sigverify-conformance",
  "kql-cutover",
  "privatelink-dns-lint",
  "argocd-crd-health",
  "keda-scaler-wait-slo",
  "kubectl-hpa-tune",
  "budgetproof",
  "azure-whatif-filter",
  "chaos-witness",
  "faultweaver",
  "burn-sentry",
  "canary-tribunal",
  "orpheus-rollback",
  "policy-synapse",
  "hephaestus-ledger",
  "aegis-nexus",
  "argus-evidence",
  "ariadne-thread",
  "cassandra-upgrade",
  "chronos-keys",
  "janus-gate",
  "penelope-loom",
  "aws-ecs-platform-blueprint",
  "aws-ecs-terraform",
  "terracog",
  "titan-fleet",
  "carbon-oracle",
  "midas-lens"
];

export const anatomyHref = repo =>
  `#anatomy-${ANATOMY.includes(repo) ? repo : ANATOMY[0]}`;

export const hasAnatomy = repo => ANATOMY.includes(repo);

export const loadAnatomy = () =>
  import(/* webpackChunkName: "anatomy" */ "../components/Anatomy/Anatomy");
