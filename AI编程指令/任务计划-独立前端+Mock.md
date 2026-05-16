# 任务计划：保存前端 + Mock系统

## 目标
将 Langflow 前端源代码复制到独立的文件夹，添加 Mock 数据层，使其无需后端也能完整展示功能。

## 执行步骤

### 1. 分析现有代码结构
- ✅ 分析前端项目结构（React 19 + TypeScript + Vite 7）
- ✅ 分析 API 调用层（Axios + TanStack React Query）
- ✅ 分析现有 Mock 机制（getDevMockResponse）
- ✅ 梳理所有 API 端点

### 2. 复制前端代码
- ✅ 使用 robocopy 复制 src/frontend 到 langflow-frontend-standalone
- ✅ 清理 node_modules、.dspy_cache、__mocks__

### 3. 创建 Mock 系统（第一次 - 失败）
- ✅ 创建 `src/mock/mock-data.ts` - Mock 数据层
- ✅ 创建 `src/mock/mock-handler.ts` - Mock 请求处理器（使用 `matchUrl` 简单匹配）
- ✅ 修改 `api.tsx` - 添加 request 拦截器 + response 拦截器
- ✅ 修改 `vite.config.mts` - 移除后端代理
- ✅ 创建 `.env` 文件
- ❌ **问题：点击无反应** - request拦截器 `throw` 方式导致 Axios promise 链断裂

### 4. 修复 Mock 系统（第二次 - 修复）
- ✅ **根本原因分析**：
  - 请求拦截器 `throw mockResponse` 导致 Axios 内部 promise 链处理异常
  - 路由匹配函数 `matchUrl` 使用 `url.includes()` 导致 `/api/v1/flows/id` 误匹配列表 handler
  - `/api/v1/users/whoami` 返回数组而非单个用户对象
  - 认证流程阻塞 UI 渲染
- ✅ **修复方案**：
  - 改用 Axios `adapter` 机制替代 request 拦截器（adapter 直接返回 mock 响应）
  - 重写路由匹配逻辑：使用 `idFromPath()` 和 `isExactListPath()` 精确匹配
  - 分离 list 和 detail 端点处理逻辑
  - 添加独立模式认证绕过（修改 `authContext.tsx` 自动登录）
- ✅ **Mock 端点覆盖**：30+ 个 API 端点全部匹配

### 5. 测试验证
- ✅ 安装依赖（npm install）
- ✅ 启动开发服务器（Vite 7.3.2）
- ✅ 验证页面正常加载（index.tsx 返回 200）
- ✅ 验证 Mock 文件正常编译（mock-handler.ts 返回 200, 228KB）
- ✅ 验证路由匹配正确性

## 已修改的文件清单

| 文件 | 操作 |
|------|------|
| `langflow-frontend-standalone/` | 新建，独立前端文件夹 |
| `src/mock/mock-data.ts` | 新建，Mock 数据层 |
| `src/mock/mock-handler.ts` | **重写**，修复路由匹配逻辑 |
| `src/controllers/API/api.tsx` | **重写**，改用 adapter 机制 |
| `src/contexts/authContext.tsx` | **修改**，添加独立模式认证绕过 |
| `vite.config.mts` | 修改，移除后端代理依赖 |
| `.env` | 新建，独立运行环境变量 |

## 修复的关键问题

### 问题1：Axios 拦截器机制不稳定
- **旧方案**：request 拦截器 `throw mockResponse`，response 错误处理器捕获
- **问题**：throw 导致 Axios 内部 promise 链状态混乱，某些情况下响应数据丢失
- **修复**：使用 `api.defaults.adapter` 直接替换 HTTP 请求逻辑，干净利落

### 问题2：路由匹配错误
- **旧方案**：`matchUrl(url, "/api/v1/flows/")` 使用 `includes` 模糊匹配
- **问题**：`/api/v1/flows/some-id` 错误匹配列表 handler，返回数组而非单个对象
- **修复**：使用 `idFromPath()` 提取路径ID，`isExactListPath()` 判断是否列表请求

### 问题3：认证流程阻塞 UI
- **旧方案**：完全依赖 API mock 完成认证流程（auto_login → login → whoami → variables）
- **问题**：任何一个环节数据格式不匹配都会导致认证失败，UI 停留在加载状态
- **修复**：独立模式下在 `AuthProvider` 中直接设置认证状态，绕过整个 API 认证链

## 工作原理

```
浏览器 ──HTTP请求──► Vite Dev Server (localhost:3000)
                        │
                        ▼
                  Axios Adapter (mock拦截)
                        │
                        ├─ 匹配端点 → 返回 Mock 数据 (status 200)
                        │
                        └─ 未匹配 → 返回 404 { detail: "Mock not implemented" }
```

## Mock 支持的 API 端点

| 端点 | 方法 | 说明 |
|------|------|------|
| `/health_check`, `/health` | GET | 健康检查 |
| `/api/v1/version` | GET | 版本信息 |
| `/api/v1/session` | GET | 会话信息 |
| `/api/v1/auto_login` | GET | 自动登录 |
| `/api/v1/login` | POST | 登录 |
| `/api/v1/logout` | POST | 注销 |
| `/api/v1/refresh` | POST | 刷新令牌 |
| `/api/v1/config` | GET | 系统配置 |
| `/api/v1/all` | GET | 所有组件类型 |
| `/api/v1/flows/` | GET/POST | 流程列表/创建 |
| `/api/v1/flows/{id}` | GET/PATCH/DELETE | 单个流程 CRUD |
| `/api/v1/flows/basic_examples` | GET | 基本示例 |
| `/api/v1/projects/` | GET/POST | 文件夹列表/创建 |
| `/api/v1/projects/{id}` | GET/PATCH/DELETE | 文件夹 CRUD |
| `/api/v1/users` | GET | 用户列表 |
| `/api/v1/users/whoami` | GET | 当前用户信息 |
| `/api/v1/variables/` | GET/POST/PATCH/DELETE | 全局变量 CRUD |
| `/api/v1/monitor/messages` | GET/DELETE | 消息列表/清除 |
| `/api/v1/monitor/builds` | GET | 构建状态 |
| `/api/v1/build/` | POST | 流程构建 |
| `/api/v1/api_key` | GET/POST/DELETE | API 密钥 CRUD |
| `/api/v1/files/` | GET/POST | 文件管理 |
| `/api/v1/store` | GET | 商店 |
| `/api/v1/models/providers` | GET | 模型提供商 |
| `/api/v1/knowledge_bases` | GET/POST | 知识库 |
| `/api/v1/mcp/servers` | GET/POST | MCP 服务器 |
| `/api/v1/deployments` | GET | 部署列表 |
| `/api/v1/validate` | POST | 代码验证 |
| `/api/v1/run` | POST | 流程运行 |
| 更多... | | 其他端点均有默认响应 |
