# agent-config

跨设备同步的个人 AI 协作规范、默认技术栈约束与项目模板仓库，同时作为 **Claude Code**、**Antigravity CLI** 与 **DeepSeek Harness** 新机环境配置总入口。

## 仓库内容

| 路径 | 同步目标 | 说明 |
| --- | --- | --- |
| [AGENTS.md](AGENTS.md) | `~/.agents/AGENTS.md`（同步链接至 `~/.claude/CLAUDE.md` 与 `~/.gemini/config/AGENTS.md`） | 三端共享的全局协作规范 |
| [docs/tech-stack.md](docs/tech-stack.md) | `~/.agents/docs/tech-stack.md` | 新项目默认技术选型与栈内约束 |
| [docs/models.example.md](docs/models.example.md) | 手动复制为 `~/.agents/docs/models.md`（不入 Git） | 模型供应商清单脱敏模板 |
| [templates/project-AGENTS.md](templates/project-AGENTS.md) | `~/.agents/templates/project-AGENTS.md` | 新项目根 `AGENTS.md` 初始化模板 |
| [dsh/AGENTS.md](dsh/AGENTS.md) | `~/.dsh/AGENTS.md` | DeepSeek Harness 宿主插件开发规则 |
| [scripts/sync.mjs](scripts/sync.mjs) | 本机幂等建链脚本 | macOS/Linux 建软链，Windows 建 NTFS 硬链（支持 `--check`） |

> 安全约定：含真实密钥的 `~/.agents/docs/models.md` 严禁提交进本仓库（已由 `.gitignore` 与 `scripts/sync.mjs` 双重拦截）。

## 新机一键配置（macOS）

```bash
# 1. 拉取并同步全局规范与模板（常驻 ~/.config/agent-config，避免与 ~/.agents/skills 嵌套建库）
if [ -d "$HOME/.config/agent-config/.git" ]; then
  git -C "$HOME/.config/agent-config" pull --ff-only
else
  mkdir -p "$HOME/.config"
  git clone https://github.com/dawn0608/agent-config.git "$HOME/.config/agent-config"
fi
node "$HOME/.config/agent-config/scripts/sync.mjs"

# 2. 按需初始化本机模型测试凭据（仅本地保存，不入 Git）
# cp ~/.config/agent-config/docs/models.example.md ~/.agents/docs/models.md && chmod 600 ~/.agents/docs/models.md

# 3. 配套通用技能（Claude / Antigravity / DeepSeek 三端共用）
if [ -d "$HOME/.agents/skills/.git" ]; then
  git -C "$HOME/.agents/skills" pull --ff-only
else
  mkdir -p "$HOME/.agents"
  git clone https://github.com/dawn0608/skills.git "$HOME/.agents/skills"
fi
mkdir -p "$HOME/.claude"
[ -e "$HOME/.claude/skills" ] || ln -s "$HOME/.agents/skills" "$HOME/.claude/skills"
```

## 新机一键配置（Windows PowerShell 7）

```powershell
# 1. 拉取并同步全局规范与模板（文件使用 NTFS 硬链，无需管理员权限）
$cfgDir = Join-Path $env:USERPROFILE ".config\agent-config"
if (Test-Path (Join-Path $cfgDir ".git")) {
  git -C $cfgDir pull --ff-only
} else {
  New-Item -ItemType Directory -Force -Path (Split-Path $cfgDir) | Out-Null
  git clone https://github.com/dawn0608/agent-config.git $cfgDir
}
node (Join-Path $cfgDir "scripts\sync.mjs")

# 2. 配套通用技能（Claude / Antigravity / DeepSeek 三端共用）
$skillsDir = Join-Path $env:USERPROFILE ".agents\skills"
if (Test-Path (Join-Path $skillsDir ".git")) {
  git -C $skillsDir pull --ff-only
} else {
  New-Item -ItemType Directory -Force -Path (Split-Path $skillsDir) | Out-Null
  git clone https://github.com/dawn0608/skills.git $skillsDir
}
$claudeSkills = Join-Path $env:USERPROFILE ".claude\skills"
New-Item -ItemType Directory -Force -Path (Split-Path $claudeSkills) | Out-Null
if (-not (Test-Path $claudeSkills)) {
  New-Item -ItemType Junction -Path $claudeSkills -Target $skillsDir | Out-Null
}
```

## 配套插件

- 三端原生插件（状态栏、桌面通知、DeepSeek 扩展）见 [dawn0608/agent-plugins](https://github.com/dawn0608/agent-plugins)，按其根目录 `README.md` 与对应工具目录安装即可。

## 验证

```bash
node --test test/sync.test.mjs
node scripts/sync.mjs --check
```
