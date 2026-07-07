# 健身动作库 H5

基于 [hasaneyldrm/exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset) 的纯前端健身动作浏览器，无需数据库，数据与 GIF 均本地化。

## 功能

- 浏览 1300+ 健身动作，支持搜索与筛选（部位 / 器械 / 目标肌群）
- 中文动作要领（分步展示）
- GIF 动作演示（本地资源）
- 收藏动作（localStorage）
- 今日训练计划（localStorage）

## 快速开始

```bash
# 1. 下载 GIF 资源（首次运行，约需数分钟）
python scripts/download_gifs.py

# 2. 启动本地服务器
python -m http.server 8080

# 3. 浏览器打开
# http://localhost:8080
```

手机访问：确保电脑与手机在同一局域网，用手机浏览器打开 `http://<电脑IP>:8080`。

## 目录结构

```
├── index.html          # H5 主页面
├── css/app.css         # 样式
├── js/app.js           # 应用逻辑
├── data/exercises.json # 动作数据（含中文说明）
├── assets/gifs/        # 本地 GIF 资源
└── scripts/
    └── download_gifs.py # GIF 批量下载脚本
```

## 数据来源

- 动作元数据：[hasaneyldrm/exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset)
- GIF 动画：ExerciseDB CDN（`static.exercisedb.dev`），仅供个人学习使用

## 说明

- 必须通过 HTTP 服务器访问（不能直接双击打开 HTML），否则无法加载 JSON 数据
- 收藏与训练计划保存在浏览器 localStorage，清除浏览器数据会丢失
