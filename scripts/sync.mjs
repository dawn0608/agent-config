import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const check = process.argv.includes("--check");
const win = process.platform === "win32";
const home = os.homedir();

// 安全防线：真实密钥清单绝不允许出现在仓库内。
const forbiddenSecretFile = path.join(repoRoot, "docs", "models.md");
if (fs.existsSync(forbiddenSecretFile)) {
  throw new Error("检测到仓库内存在敏感文件 docs/models.md，已中止操作，请移出仓库。");
}

const agentsDir = path.join(home, ".agents");
const claudeDir = path.join(home, ".claude");
const geminiConfigDir = path.join(home, ".gemini", "config");
const dshDir = path.join(home, ".dsh");

const targets = [
  {
    src: path.join(repoRoot, "AGENTS.md"),
    dst: path.join(agentsDir, "AGENTS.md"),
    linkTarget: path.join(repoRoot, "AGENTS.md"),
  },
  {
    src: path.join(repoRoot, "docs", "tech-stack.md"),
    dst: path.join(agentsDir, "docs", "tech-stack.md"),
    linkTarget: path.join(repoRoot, "docs", "tech-stack.md"),
  },
  {
    src: path.join(repoRoot, "templates", "project-AGENTS.md"),
    dst: path.join(agentsDir, "templates", "project-AGENTS.md"),
    linkTarget: path.join(repoRoot, "templates", "project-AGENTS.md"),
  },
  {
    src: path.join(repoRoot, "AGENTS.md"),
    dst: path.join(claudeDir, "CLAUDE.md"),
    linkTarget: path.join(agentsDir, "AGENTS.md"),
  },
  {
    src: path.join(repoRoot, "AGENTS.md"),
    dst: path.join(geminiConfigDir, "AGENTS.md"),
    linkTarget: path.join(agentsDir, "AGENTS.md"),
  },
  {
    src: path.join(repoRoot, "dsh", "AGENTS.md"),
    dst: path.join(dshDir, "AGENTS.md"),
    linkTarget: path.join(repoRoot, "dsh", "AGENTS.md"),
    dirMode: 0o700,
  },
];

function sameFile(a, b) {
  try {
    const sa = fs.statSync(a, { bigint: true });
    const sb = fs.statSync(b, { bigint: true });
    return sa.dev === sb.dev && sa.ino === sb.ino;
  } catch {
    return false;
  }
}

function sameBytes(a, b) {
  try {
    return fs.readFileSync(a).equals(fs.readFileSync(b));
  } catch {
    return false;
  }
}

function isSynced({ src, dst, linkTarget }) {
  if (!fs.existsSync(dst)) return false;
  if (win) {
    return sameFile(src, dst) || sameBytes(src, dst);
  }
  try {
    const lst = fs.lstatSync(dst);
    return lst.isSymbolicLink() && fs.realpathSync(dst) === fs.realpathSync(src) && fs.readlinkSync(dst) === linkTarget;
  } catch {
    return false;
  }
}

function replaceSymlinkAtomic(target, dst) {
  const tmp = `${dst}.tmp.${randomUUID()}`;
  try {
    fs.symlinkSync(target, tmp);
    fs.renameSync(tmp, dst);
  } finally {
    fs.rmSync(tmp, { force: true });
  }
}

function syncOne({ src, dst, linkTarget, dirMode }) {
  if (!fs.existsSync(src)) {
    throw new Error("缺少仓库源文件：" + src);
  }
  const parent = path.dirname(dst);
  if (!fs.existsSync(parent)) {
    fs.mkdirSync(parent, { recursive: true, ...(dirMode && !win ? { mode: dirMode } : {}) });
  }
  if (isSynced({ src, dst, linkTarget })) {
    return "unchanged";
  }
  if (win) {
    try {
      fs.rmSync(dst, { force: true });
      fs.linkSync(src, dst);
      return "hardlinked";
    } catch (err) {
      if (["EXDEV", "EPERM", "EACCES"].includes(err?.code)) {
        fs.copyFileSync(src, dst);
        return "copied";
      }
      throw err;
    }
  }
  replaceSymlinkAtomic(linkTarget, dst);
  return "symlinked";
}

if (check) {
  const problems = [];
  for (const item of targets) {
    if (!isSynced(item)) {
      problems.push(`未同步：${item.dst} -> ${item.linkTarget}`);
    }
  }
  if (problems.length > 0) {
    for (const p of problems) console.error(p);
    process.exit(1);
  }
  console.log(`OK (${targets.length} 个全局规则与模板链接均已就绪)`);
  process.exit(0);
}

let copiedCount = 0;
for (const item of targets) {
  const mode = syncOne(item);
  if (mode === "copied") copiedCount += 1;
  console.log(`[${mode}] ${item.dst}`);
}

const localModels = path.join(agentsDir, "docs", "models.md");
if (!fs.existsSync(localModels)) {
  console.log(
    `\n提示：尚未检测到 ${localModels}。\n` +
      `如需真实模型测试，请手动复制 ${path.join(repoRoot, "docs", "models.example.md")} 到该路径并填入密钥` +
      (win ? "。" : "（建议执行 chmod 600 ~/.agents/docs/models.md）。"),
  );
}
if (copiedCount > 0) {
  console.log("\n注意：检测到跨盘符回退为复制模式，后续 git pull 更新后请再次运行 node scripts/sync.mjs。");
}
