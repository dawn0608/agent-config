# 模型供应商与测试凭据（示例模板）

本文件为不含密钥的公开结构模板。在新电脑上请手动复制到 `~/.agents/docs/models.md`（macOS 建议执行 `chmod 600 ~/.agents/docs/models.md`），填入真实 `api_key` 后仅保留在本机，**严禁提交到 Git**。

- 下方唯一 JSON 数据块以供应商 ID 索引配置。`base_url` 是默认 OpenAI 兼容入口，其他模型能力按官方文档采用对应协议和地址。百炼密钥所属地域为华北2（北京）。
- 选型时由程序仅提取非密钥元数据。执行时读取 `api_key`，按 `api_key_env` 或项目实际变量名注入测试进程，遵循项目凭据隔离。
- 真实 `models.md` 含真实密钥，权限保持 `0600`。密钥仅供执行进程使用，读取、调试和交付时须避免回显到回复、日志、追踪、源码或 Git。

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
