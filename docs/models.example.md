# 模型供应商与测试凭据（示例模板）

本文件为脱敏结构模板。新机请手动复制到 `~/.agents/docs/models.md`（macOS 执行 `chmod 600 ~/.agents/docs/models.md`），填入真实 `api_key` 后仅本地保存，**严禁入 Git**。

- 下方唯一 JSON 块以供应商 ID 索引；`base_url` 为默认 OpenAI 兼容入口，其他能力按官方文档协议调用。百炼密钥所属地域为华北2（北京）。
- 选型时优先通过脚本仅提取非密钥元数据；测试时读取 `api_key` 按 `api_key_env` 或项目变量名注入子进程，严禁密钥进入回复、日志、追踪、源码或 Git。

## 供应商

```json
{
  "providers": {
    "deepseek": {
      "name": "DeepSeek 官网",
      "base_url": "https://api.deepseek.com",
      "api_format": "openai-compatible",
      "docs_url": "https://api-docs.deepseek.com/",
      "api_key_env": "DEEPSEEK_API_KEY",
      "api_key": ""
    },
    "bailian": {
      "name": "阿里云百炼",
      "region": "cn-beijing",
      "base_url": "https://dashscope.aliyuncs.com/compatible-mode/v1",
      "api_format": "openai-compatible",
      "docs_url": "https://help.aliyun.com/zh/model-studio/base-url",
      "api_key_env": "DASHSCOPE_API_KEY",
      "api_key": ""
    }
  }
}
```
