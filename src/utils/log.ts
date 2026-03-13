import * as p from "@clack/prompts";
import pc from "picocolors";

export function intro(projectName: string) {
  p.intro(pc.bgCyan(pc.black(` create-vibe → ${projectName} `)));
}

export function step(message: string) {
  p.log.step(message);
}

export function success(message: string) {
  p.log.success(message);
}

export function warn(message: string) {
  p.log.warn(message);
}

export function error(message: string) {
  p.log.error(message);
}

export function outro(message: string) {
  p.outro(pc.green(message));
}
