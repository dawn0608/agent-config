import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const syncScript = path.join(repoRoot, "scripts", "sync.mjs");
const win = process.platform === "win32";

function runSync(home, args = []) {
  const r = spawnSync(process.execPath, [syncScript, ...args], {
    encoding: "utf8",
    env: { ...process.env, HOME: home, USERPROFILE: home },
    timeout: 30000,
  });
  return r;
}

describe("agent-config sync", () => {
  test("仓库内无真实密钥文件且模板脱敏完整", () => {
    assert.ok(!fs.existsSync(path.join(repoRoot, "docs", "models.md")));
    const example = fs.readFileSync(path.join(repoRoot, "docs", "models.example.md"), "utf8");
    const jsonMatch = example.match(/```json\s*([\s\S]*?)```/);
    assert.ok(jsonMatch, "models.example.md 应包含 JSON 代码块");
    const parsed = JSON.parse(jsonMatch[1]);
    for (const [id, provider] of Object.entries(parsed.providers)) {
      assert.equal(provider.api_key, "", `模板中 ${id}.api_key 必须为空字符串`);
    }
    const agents = fs.readFileSync(path.join(repoRoot, "AGENTS.md"), "utf8");
    assert.ok(!agents.includes("/Users/dawn/"), "AGENTS.md 不应硬编码 /Users/dawn/ 绝对路径");
  });

  test("隔离环境首次同步、幂等复跑、校验通过且保护本地 models.md", () => {
    const home = fs.mkdtempSync(path.join(os.tmpdir(), "agent-config-test-"));
    try {
      // 预先放置模拟的本地 models.md（0600），验证同步过程绝不覆写。
      const localModels = path.join(home, ".agents", "docs", "models.md");
      fs.mkdirSync(path.dirname(localModels), { recursive: true });
      fs.writeFileSync(localModels, "LOCAL_SECRET_SENTINEL\n", { mode: 0o600 });

      const first = runSync(home);
      assert.equal(first.status, 0, first.stderr || first.stdout);

      const expected = [
        path.join(home, ".agents", "AGENTS.md"),
        path.join(home, ".agents", "docs", "tech-stack.md"),
        path.join(home, ".agents", "templates", "project-AGENTS.md"),
        path.join(home, ".claude", "CLAUDE.md"),
        path.join(home, ".gemini", "config", "AGENTS.md"),
        path.join(home, ".dsh", "AGENTS.md"),
      ];
      for (const file of expected) {
        assert.ok(fs.existsSync(file), `缺少同步目标：${file}`);
        if (!win) {
          assert.ok(fs.lstatSync(file).isSymbolicLink(), `macOS/Linux 应为软链：${file}`);
        }
      }

      const checked = runSync(home, ["--check"]);
      assert.equal(checked.status, 0, checked.stderr || checked.stdout);

      const second = runSync(home);
      assert.equal(second.status, 0, second.stderr || second.stdout);
      assert.match(second.stdout, /\[unchanged\]/);

      // 验证 models.md 原件丝毫未动
      assert.equal(fs.readFileSync(localModels, "utf8"), "LOCAL_SECRET_SENTINEL\n");
      if (!win) {
        assert.equal(fs.statSync(localModels).mode & 0o777, 0o600);
      }
    } finally {
      fs.rmSync(home, { recursive: true, force: true });
    }
  });
});
