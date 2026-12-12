# 默认技术选型与栈内约束

仅在**新项目或新增模块技术栈未定且符合需求**时参考；已有项目沿用有效架构与依赖，不为统一技术栈而重构。采用某技术栈时，仅将对应约束摘入项目根 `AGENTS.md`。

## 仓库形态

- 默认单仓库模块化单体；全栈项目可按 `backend/`、`frontend/` 分层。

## Python 后端与数据

- 工具链与框架：`uv` 管理依赖与锁文件，Ruff 做 lint，Pyright 做类型检查，pytest 做测试；HTTP API 默认 FastAPI + Pydantic。
- 依赖锁约束：用 `uv add` / `uv remove` 增删依赖，`uv lock` 更新锁文件，禁止手改 `uv.lock`；版本约束按兼容性与项目需求确定。
- 数据库：服务端关系库默认 PostgreSQL（Python 用 SQLAlchemy + Alembic），轻量单机或嵌入式用 SQLite；Redis 仅在需要缓存、队列或协调能力时引入。
- 迁移约束：Schema 变更必须使用 Alembic migration；可通过 `--autogenerate` 生成初稿但必须审查迁移内容，禁止绕过迁移直改受管数据库结构。

## 前端

- 技术选型：简单静态页优先原生 HTML/CSS；交互应用默认 React + TypeScript（strict）+ Vite + pnpm + ESLint；需 SSR、预渲染或服务端组件时采用 Next.js；样式与组件库优先 Tailwind CSS + shadcn/ui；组件测试按需用 Vitest + React Testing Library。
- 接口与入口：OpenAPI 对接优先生成类型与客户端，禁止手改生成文件（修改源定义后重新生成）；全栈项目优先统一对外入口，通过 `/api` 等相对路径转发后端。

## 构建与部署

- 自管单服务器默认 Linux + Docker Compose；托管应用或静态站点优先使用目标平台原生部署方式。
- 容器镜像与依赖默认官方源；网络受限时可切换至可信且经过验证的镜像源，保持 TLS 校验开启。
- Docker 部署配置区分本地与服务器运行环境，敏感参数通过运行时配置注入。

## 智能体与模型应用

仅适用于包含模型调用或工具调用的业务功能。

- 编排：简单场景优先直接模型调用或最小工作流；需状态编排、持久恢复或复杂分支时优先考虑 LangGraph。
- 文档：LangChain / LangGraph 开发优先通过 MCP `langchain-docs`、`langchain-reference` 查阅官方文档。
- 提示词：业务提示词按业务放根 `prompts/` 下，使用 Markdown 模板随应用发布并纳入版本管理；模板变量用 `{}`，字面量花括号用 `{{}}` 转义。
- 验收：模型相关功能须通过真实调用与代表性业务案例验收；行为变更时回归受影响案例。
