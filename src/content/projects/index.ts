import { projectSchema, type Project } from "../schemas";
import { z } from "zod";

/**
 * Verified portfolio projects from https://github.com/uhoh-vaibhav (Phase 5).
 * Statuses strictly follow CR-07 based on each repository's current implementation state.
 */
export const projects: Project[] = z.array(projectSchema).parse([
  {
    slug: "careeros",
    title: "CareerOS",
    summary:
      "AI-driven career readiness platform combining resume ATS analysis, skill-gap roadmaps, and mock interviews.",
    status: "in-progress",
    context: "academic",
    category: "full-stack",
    tags: [
      "TypeScript",
      "Next.js",
      "Express",
      "Prisma",
      "PostgreSQL",
      "FastAPI",
      "Redis",
      "Docker",
    ],
    year: 2026,
    featured: true,
    order: 1,
    problem:
      "Early-career candidates rely on disconnected tools for resume screening, skill roadmaps, and interview practice, leaving feedback fragmented without shared candidate context.",
    solution:
      "Engineered a three-service monorepo pairing a Next.js web client and an Express/Prisma/PostgreSQL API gateway with a decoupled Python FastAPI intelligence service backed by Redis caching and swappable LLM/vector adapters.",
    contributions: [
      "Architected authentication and RBAC flows in Express using JWT, bcrypt, helmet security headers, rate limiting, and strict Zod request validation over Prisma and PostgreSQL.",
      "Built the decoupled FastAPI intelligence service for PDF resume parsing, heuristic ATS scoring, target-role skill-gap analysis, study-mode roadmaps, context-aware AI mentoring, and rubric-scored mock interviews.",
      "Configured adapter factories (mock, OpenAI, Gemini, Chroma, Pinecone) so the full five-container Docker Compose stack runs reliably offline or with live cloud model providers.",
      "Set up multi-stage Docker builds, GitHub Actions CI across backend/frontend/AI test suites, Trivy security scanning, and GHCR/cloud deployment workflows.",
    ],
    challenges: [
      "Keeping the AI service testable and reproducible in CI without leaking API keys or depending on external LLM quotas (resolved with deterministic mock adapters).",
      "Coordinating Prisma schema generation, cross-service health checks, and CORS/cookie settings across local Docker Compose and cloud hosts (Vercel, Render).",
    ],
    lessons: [
      "Enforcing strict Pydantic schemas at the AI boundary eliminates brittle JSON parsing across services.",
      "Separating adapter interfaces from business workflows keeps local development, CI integration checks, and cloud rollouts predictable.",
    ],
    links: {
      github: "https://github.com/uhoh-vaibhav/CareerOS",
      live: "https://career-os-theta-vert.vercel.app",
    },
    media: {
      cover: {
        src: "/images/projects/careeros.webp",
        alt: "CareerOS student overview dashboard showing career readiness score, mock interview action, resume ATS score, skill match, and target role skill gap.",
        caption: "CareerOS student overview dashboard.",
      },
    },
    published: true,
    placeholder: false,
    readinessConfirmed: true,
  },
  {
    slug: "talent-risk",
    title: "Talent Risk & Promotion Intelligence",
    summary:
      "Explainable dual-model ML platform predicting attrition risk and promotion readiness with SHAP and fairness audits.",
    status: "completed",
    context: "personal",
    category: "ml",
    tags: ["Python", "FastAPI", "scikit-learn", "XGBoost", "SHAP", "Prefect", "MLflow", "Pytest"],
    year: 2026,
    featured: true,
    order: 2,
    problem:
      "Organizations frequently evaluate retention risk and promotion readiness in isolation, making interventions reactive and obscuring why specific employees are flagged.",
    solution:
      "Built a dual-domain ML pipeline and FastAPI inference service combining voluntary attrition risk and promotion readiness into a calibrated 2x2 talent matrix with SHAP attributions and demographic fairness auditing.",
    contributions: [
      "Kept IBM HR Attrition and HR Promotion datasets separated with dataset-specific schema validation and cryptographic SHA-256 data provenance manifests instead of synthesizing combined records.",
      "Refactored preprocessing pipelines (imputers, scalers, and domain-derived ratios) to fit strictly inside training folds so validation splits remain free of data leakage.",
      "Benchmarked Logistic Regression, Random Forest, and XGBoost with 5-fold stratified cross-validation, threshold tuning, SHAP local/global attributions, and EEOC Four-Fifths disparate-impact audits across gender and age groups.",
      "Exposed 12 stateless single-record, batch CSV, model-metrics, fairness-audit, and explorer endpoints via FastAPI alongside 29 automated pytest checks and Prefect orchestration.",
    ],
    challenges: [
      "Handling severe positive-class imbalance (~4.3% promotion vs. ~14.2% attrition) without letting tree ensembles overfit noisy splits.",
      "Keeping predictions interpretable for decision-makers rather than outputting opaque probability scores.",
    ],
    lessons: [
      "Baseline calibrated linear models with clean train-only feature engineering can outperform heavier tree ensembles on imbalanced tabular splits under PR-AUC.",
      "Baking explainability and fairness checks directly into the training artifact pipeline makes governance repeatable on every retrain.",
    ],
    links: {
      github: "https://github.com/uhoh-vaibhav/talent_risk",
    },
    media: {
      cover: {
        src: "/images/projects/talent-risk.webp",
        alt: "Talent Risk AI workforce overview dashboard showing dataset baselines, 2x2 talent matrix distribution, classifier metrics, SHAP engine status, and demographic fairness compliance.",
        caption: "Talent Risk & Promotion Intelligence overview dashboard.",
      },
    },
    published: true,
    placeholder: false,
    readinessConfirmed: true,
  },
  {
    slug: "mirage-money",
    title: "MiRAGE Money",
    summary:
      "Offline-first pay-cycle budgeting app calculating safe-to-spend limits using user-defined expense envelopes.",
    status: "in-progress",
    context: "personal",
    category: "full-stack",
    tags: ["TypeScript", "React", "Vite", "Capacitor", "Android", "Vitest", "PWA"],
    year: 2026,
    featured: true,
    order: 3,
    problem:
      "Standard monthly trackers break when users think in custom pay cycles and need immediate clarity on what remains safely spendable after fixed commitments and protected savings goals.",
    solution:
      "Created an offline-first pay-cycle budgeting application in TypeScript and React (with Capacitor Android packaging) where every envelope and calculation runs deterministically from user-entered state in browser storage.",
    contributions: [
      "Implemented pure pay-cycle math calculating remaining safe-to-spend balances, days left in cycle, and daily spend budgets while isolating dedicated savings goals from spendable funds.",
      "Added full envelope and transaction lifecycle workflows with delete-protection guards on active envelopes and transparent migration removing hidden starter allocations (v0.3).",
      "Configured progressive web app support alongside Capacitor native Android project sync without requiring external accounts or banking credentials.",
      "Covered core financial arithmetic and edge cases in automated Vitest unit tests (`finance.test.ts`).",
    ],
    challenges: [
      "Preventing silent emergency-goal deductions from surprising first-time users when initializing a pay cycle.",
      "Keeping financial calculations purely deterministic across edits, deletions, and browser persistence reloads.",
    ],
    lessons: [
      "Isolating financial arithmetic into pure TypeScript functions makes edge-case testing with Vitest fast and reliable across Web and Capacitor targets.",
      "Explicit user-initiated allocations build far more trust in personal finance tools than clever hidden defaults.",
    ],
    links: {
      github: "https://github.com/uhoh-vaibhav/expenses_track",
    },
    media: {
      cover: {
        src: "/images/projects/mirage-money.webp",
        alt: "MiRAGE Money budgeting home screen showing current pay cycle, days left, safe-to-spend balance, daily safe spend allowance, unassigned balance prompt, and navigation bar.",
        caption: "MiRAGE Money pay-cycle safe-to-spend interface.",
      },
    },
    published: true,
    placeholder: false,
    readinessConfirmed: true,
  },
]);
