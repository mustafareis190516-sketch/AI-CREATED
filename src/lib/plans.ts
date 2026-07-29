import type { PlanType } from "@/lib/db/subscriptions";

export const PLAN_LIMITS: Record<PlanType, number> = {
  FREE: 3,
  PRO: 1000,
  BUSINESS: 10000,
};

export const PLAN_LABELS: Record<PlanType, string> = {
  FREE: "Free",
  PRO: "Pro",
  BUSINESS: "Business",
};

export function getModelForPlan(plan: PlanType): string {
  switch (plan) {
    case "PRO":
      return process.env.MISTRAL_MODEL_PRO ?? "mistral-large-latest";
    case "BUSINESS":
      return process.env.MISTRAL_MODEL_BUSINESS ?? "mistral-large-latest";
    default:
      return process.env.MISTRAL_MODEL_FREE ?? "mistral-small-latest";
  }
}
