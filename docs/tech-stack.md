# 默认技术选型与栈内约束

仅在**新项目或新增模块技术栈未定且契合需求**时参考；已有项目沿用现有架构，不为统一技术栈而重构。

## 总体形态与选型原则

- 默认单仓库模块化单体；前后端架构与语言按场景自主判断，不强绑前后端分离或固定后端语言。
- 适合 TypeScript 全栈的场景直接采用 TS 全栈；涉及重 AI 编排、数据处理或更适合 Python 生态的场景再采用 Python 后端。

## 生态偏好

- **TypeScript / 前端**：优先 `pnpm` + TypeScript（strict）；常用 React / Next.js + Tailwind CSS + shadcn/ui，简单静态页用原生 HTML/CSS；全栈/后端框架、ORM 与测试工具按场景自主判断。
- **Python**：`uv` 管理依赖与环境，Ruff（lint/format），Pyright（类型检查），pytest（测试）；HTTP API 默认 FastAPI + Pydantic。
- **前后端分离时**：优先从 OpenAPI 生成类型与客户端；统一对外入口，通过 `/api` 等相对路径代理后端。

## 数据与存储

- 数据库仅在 **PostgreSQL**（服务端）与 **SQLite**（轻量单机/嵌入式）中二选一；**需要向量检索时直接使用 PostgreSQL（`pgvector`）**，不额外引入独立向量数据库。
- Schema 变更统一走迁移工具（Python 常用 SQLAlchemy + Alembic），不直改受管表结构；Redis 按需引入。

## 生产部署

- 生产环境统一采用 **Linux + Docker Compose** 部署。

## 智能体与模型应用

仅适用于包含模型调用或工具调用的业务功能：

- 编排：简单场景优先直接调用或最小工作流；需状态编排、持久恢复或复杂分支时优先 LangGraph。
- 文档：LangChain / LangGraph 开发优先通过已配置的 LangChain 文档与 API Reference MCP 查最新官方文档。
- 提示词：业务提示词以 Markdown 模板放在根目录 `prompts/` 下随应用发布并纳入版本管理（模板语法按框架约定，避免硬编码在源码中）。
- 验收：模型功能须经真实模型调用与代表性业务案例验收，行为变更时回归受影响案例（不以纯 mock 替代）。
