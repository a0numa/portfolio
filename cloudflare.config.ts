import { defineConfig, exports } from "cf/config";
import * as entrypoint from "./src/index.tsx" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "fuwa-room",
    compatibilityDate: "2026-12-01",
    entrypoint,
    // 公開ドメイン。デプロイ時に DNS と証明書が自動で作られ、workers.dev は無効になる
    domains: ["aoicake.com"],
    observability: {
      enabled: true,
    },
    // public/ の GIF などは静的アセットとして Worker より先に返る
    assets: {
      notFoundHandling: "none",
    },
    exports: {
      // アクセスカウンター（src/counter.ts）
      Counter: exports.durableObject({ storage: "sqlite" }),
    },
  },
});
