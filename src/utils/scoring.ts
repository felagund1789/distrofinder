import type { Distro } from "../types/distro";
import { getCategoryInfo, getCategoryLabel } from "./categories";

export interface WizardAnswers {
  experienceLevel: "beginner" | "intermediate" | "advanced";
  primaryUse: string[]; // mapped to categories
  hardware: string[];
  priorities: string[];
  philosophy: string[];
  desktop?: string | null;
  packageManager?: string | null;
  initSystem: string[];
}

const WEIGHTS = {
  PRIMARY_USE: 4,
  SECONDARY_USE: 2,
  HARDWARE: 3,
  DESKTOP_ENVIRONMENT_EXACT_MATCH: 10,
  DESKTOP_ENVIRONMENT_PARTIAL_MATCH: 7,
  PACKAGE_MANAGEMENT: 10,
  EXPERIENCE_MATCH: 3,
  PHILOSOPHY: 1,
  EXPERIENCE_MISMATCH: -5,
  INIT_SYSTEM: 10,
};

const EXPERIENCE_BONUSES: Record<WizardAnswers["experienceLevel"], string[]> = {
  beginner: ["Beginners"],
  intermediate: [],
  advanced: ["Source-based", "Declarative"],
};

const EXPERIENCE_PENALTIES: Record<WizardAnswers["experienceLevel"], string[]> =
  {
    beginner: ["Source-based", "Declarative"],
    intermediate: ["Source-based", "Declarative", "Beginners"],
    advanced: ["Beginners"],
  };

export interface ScoredDistro {
  distro: Distro;
  score: number;
  reasons: string[];
}

type Translate = (key: string, values?: Record<string, string | number>) => string;
const english: Translate = (key, values) =>
  key.replace(/\{\{(\w+)\}\}/g, (match, name: string) =>
    values?.[name] === undefined ? match : String(values[name]),
  );

export function scoreDistro(
  distro: Distro,
  answers: WizardAnswers,
  t: Translate = english,
): ScoredDistro {
  let score = 0;
  const reasons: Set<string> = new Set();

  const distroCategories = distro.category.split(",").map((c) => c.trim());

  // Experience bonuses
  EXPERIENCE_BONUSES[answers.experienceLevel].forEach((cat) => {
    if (distroCategories.includes(cat)) {
      score += WEIGHTS.EXPERIENCE_MATCH;
      reasons.add(t(getCategoryInfo(cat).explanation ?? getCategoryLabel(cat)));
    }
  });

  // Primary use
  answers.primaryUse.forEach((cat) => {
    if (distroCategories.includes(cat)) {
      score += WEIGHTS.PRIMARY_USE;
      reasons.add(t(getCategoryInfo(cat).explanation ?? getCategoryLabel(cat)));
    }
  });

  // Hardware
  answers.hardware.forEach((cat) => {
    if (distroCategories.includes(cat)) {
      score += WEIGHTS.HARDWARE;
      reasons.add(t(getCategoryInfo(cat).explanation ?? getCategoryLabel(cat)));
    }
  });

  // Desktop environment
  if (answers.desktop) {
    if (answers.desktop.toLowerCase() === "no desktop" && (!distro.desktop || distro.desktop.toLowerCase() === "no desktop")) {
      score += WEIGHTS.DESKTOP_ENVIRONMENT_EXACT_MATCH;
      reasons.add(t("No desktop environment by default"));
    } else if (distro.defaultDesktop?.toLowerCase().includes(answers.desktop.toLowerCase())) {
      score += WEIGHTS.DESKTOP_ENVIRONMENT_EXACT_MATCH;
      reasons.add(t("Comes with {{desktop}}", { desktop: answers.desktop }));
    } else if (distro.desktop?.toLowerCase().includes(answers.desktop.toLowerCase())) {
      score += WEIGHTS.DESKTOP_ENVIRONMENT_PARTIAL_MATCH;
      reasons.add(t("{{desktop}} is available as default desktop", { desktop: answers.desktop }));
    }
  }

  // Package management
  if (answers.packageManager) {
    if (distro.packageManagement?.toLowerCase().includes(answers.packageManager.toLowerCase())) {
      score += WEIGHTS.PACKAGE_MANAGEMENT;
      reasons.add(t("Uses {{manager}} package manager", { manager: answers.packageManager }));
    }
  }

  // Init system
  if (answers.initSystem.length > 0) {
    const usesSystemD = distro.initSystem?.toLowerCase().includes("systemd");
    const initMatch =
      (answers.initSystem.includes("systemd") && usesSystemD) ||
      (answers.initSystem.includes("non-systemd") && !usesSystemD);

    if (initMatch) {
      score += WEIGHTS.INIT_SYSTEM;
      reasons.add(t(usesSystemD ? "Uses systemd" : "Is systemd-free"));
    }
  }

  // Philosophy / priorities
  answers.philosophy.forEach((cat) => {
    if (distroCategories.includes(cat)) {
      score += WEIGHTS.PHILOSOPHY;
      reasons.add(t(getCategoryInfo(cat).explanation ?? getCategoryLabel(cat)));
    }
  });

  // Experience penalties
  EXPERIENCE_PENALTIES[answers.experienceLevel].forEach((cat) => {
    if (distroCategories.includes(cat)) {
      score += WEIGHTS.EXPERIENCE_MISMATCH;
    }
  });

  return { distro, score, reasons: Array.from(reasons) };
}

export function scoreDistros(
  distros: Readonly<Distro[]>,
  answers: WizardAnswers,
  t?: Translate,
): ScoredDistro[] {
  return distros
    .map((d) => scoreDistro(d, answers, t))
    .filter((s) => Number(s.distro.popularity) > 0)
    .sort((a, b) => Number(a.distro.popularity) - Number(b.distro.popularity))
    .sort((a, b) => b.score - a.score);
}
