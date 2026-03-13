import { defineConfig } from "tsup";
import fse from "fs-extra";

export default defineConfig({
  entry: ["src/bin.ts"],
  format: ["esm"],
  target: "node20",
  clean: true,
  splitting: false,
  sourcemap: true,
  dts: false,
  banner: {
    js: "#!/usr/bin/env node",
  },
  onSuccess: async () => {
    fse.copySync("src/templates", "dist/templates");
  },
});
