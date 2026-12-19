import { skillsSchema } from "./schemas";

/**
 * Skills are categories with technology labels, never ratings (decision 22/23, CR-08).
 * Labels reflect technologies verified in portfolio spec 2.4 / 9.5 and published repositories.
 */
export const skillGroups = skillsSchema.parse([
  {
    name: "Backend",
    items: [
      { label: "Node.js" },
      { label: "Express" },
      { label: "FastAPI" },
      { label: "REST APIs" },
      { label: "Prisma" },
      { label: "Pydantic" },
      { label: "JWT & RBAC" },
      { label: "OAuth 2.0 / OIDC" },
    ],
  },
  {
    name: "Frontend",
    items: [
      { label: "TypeScript" },
      { label: "React" },
      { label: "Next.js" },
      { label: "Tailwind CSS" },
      { label: "Vite" },
      { label: "Capacitor" },
    ],
  },
  {
    name: "Databases",
    items: [{ label: "PostgreSQL" }, { label: "MongoDB" }, { label: "Redis" }],
  },
  {
    name: "Programming languages",
    items: [
      { label: "TypeScript" },
      { label: "JavaScript" },
      { label: "Python" },
      { label: "SQL" },
    ],
  },
  {
    name: "Cloud and DevOps",
    items: [
      { label: "Docker" },
      { label: "Docker Compose" },
      { label: "GitHub Actions" },
      { label: "Vercel" },
      { label: "Render" },
    ],
  },
  {
    name: "Tools and frameworks",
    items: [
      { label: "scikit-learn" },
      { label: "XGBoost" },
      { label: "SHAP" },
      { label: "MLflow" },
      { label: "Prefect" },
      { label: "Zod" },
      { label: "Vitest" },
      { label: "Pytest" },
    ],
  },
]);
