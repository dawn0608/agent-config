# DeepSeek Harness 宿主规则

仅在开发或调试 DeepSeek Harness 插件时适用：

- 接口、插槽与安装能力以目标 Harness 自带的 `cordis-plugin-development` 技能及运行时接口为准；界面优先复用宿主组件和主题变量。
- Loader 插入 ID 与客户端插槽条目 ID 跨版本保持稳定，按目标插槽契约注册；遇重复条目先查目标 profile、旧包与实际注册，确需覆盖时走宿主支持方式并验证排序。
- 同一 profile 中同一插件仅保留一个安装；改包名先卸载旧版再经宿主入口安装并核对加载结果。宿主异常凭运行时证据定位，不直接改安装产物。
