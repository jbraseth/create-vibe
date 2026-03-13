export interface ProjectConfig {
  name: string;
  targetDir: string;
  packageManager: "npm" | "pnpm" | "yarn" | "bun";
}

export interface PhaseResult {
  phase: string;
  success: boolean;
  message?: string;
}
