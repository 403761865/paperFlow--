# 论文一键排版网站

本项目包含前端 (Next.js) 和后端 (FastAPI)。

## ⚠️ 注意：Node.js 未检测到

由于当前环境未安装 Node.js，无法自动初始化前端项目。请按照 `frontend_guide/SETUP.md` 中的说明手动设置前端。

## 后端设置 (已自动完成)

后端环境已配置完毕，并正在运行。

### 手动运行后端
如果需要重新启动后端，请在项目根目录执行：

```powershell
.\venv\Scripts\uvicorn backend.main:app --reload
```

后端服务地址：`http://127.0.0.1:8000`
API 文档地址：`http://127.0.0.1:8000/docs`

## 前端设置

请查看 [frontend_guide/SETUP.md](frontend_guide/SETUP.md) 获取详细步骤。
