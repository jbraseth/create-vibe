import fse from "fs-extra";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function templateDir(): string {
  // tsup bundles into dist/bin.js, templates are at dist/templates/
  const distTemplates = path.resolve(__dirname, "templates");
  const srcTemplates = path.resolve(__dirname, "..", "src", "templates");
  return fse.existsSync(distTemplates) ? distTemplates : srcTemplates;
}

export async function copyTemplate(
  templatePath: string,
  destPath: string
): Promise<void> {
  const src = path.join(templateDir(), templatePath);
  await fse.copy(src, destPath);
}

export async function copyTemplateFile(
  templatePath: string,
  destPath: string,
  replacements?: Record<string, string>
): Promise<void> {
  const src = path.join(templateDir(), templatePath);
  if (replacements) {
    let content = await fse.readFile(src, "utf-8");
    for (const [key, value] of Object.entries(replacements)) {
      content = content.replaceAll(`{{${key}}}`, value);
    }
    await fse.outputFile(destPath, content);
  } else {
    await fse.copy(src, destPath);
  }
}

export async function ensureDir(dir: string): Promise<void> {
  await fse.ensureDir(dir);
}

export async function writeJson(
  filePath: string,
  data: unknown
): Promise<void> {
  await fse.writeJson(filePath, data, { spaces: 2 });
}

export async function readJson<T = unknown>(filePath: string): Promise<T> {
  return fse.readJson(filePath) as Promise<T>;
}

export async function patchJson(
  filePath: string,
  patcher: (data: Record<string, unknown>) => Record<string, unknown>
): Promise<void> {
  const data = await readJson<Record<string, unknown>>(filePath);
  const patched = patcher(data);
  await writeJson(filePath, patched);
}
