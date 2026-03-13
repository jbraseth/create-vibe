import { execa, type Options as ExecaOptions } from "execa";
import { spinner } from "@clack/prompts";

export async function run(
  command: string,
  args: string[],
  opts?: ExecaOptions & { label?: string }
) {
  const { label, ...execaOpts } = opts ?? {};
  const s = label ? spinner() : null;

  if (s && label) {
    s.start(label);
  }

  try {
    const result = await execa(command, args, {
      stdin: "ignore",
      stdout: "pipe",
      stderr: "pipe",
      ...execaOpts,
    });

    if (s && label) {
      s.stop(`${label} — done`);
    }

    return result;
  } catch (error) {
    if (s && label) {
      s.stop(`${label} — failed`);
    }
    throw error;
  }
}
