import { defineConfig } from "tsup";

export default defineConfig([
  {
    entry: {
      index: "src/index.ts",
      "audio/index": "src/audio/index.ts",
      "video/index": "src/video/index.ts",
      "streaming/index": "src/streaming/index.ts",
    },
    format: ["esm", "cjs"],
    dts: true,
    sourcemap: true,
    clean: true,
    minify: false,
    splitting: true,
    external: ["react"],
  },
  {
    entry: {
      "react/index": "src/react/index.ts",
    },
    format: ["esm", "cjs"],
    dts: true,
    sourcemap: true,
    clean: false,
    minify: false,
    splitting: false,
    external: ["react"],
    banner: {
      js: '"use client";',
    },
  },
]);
