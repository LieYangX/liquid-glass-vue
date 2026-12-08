# Liquid Glass Vue

独立的 Vue 3 组件库和本地组件演示站，移植自 [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass)。演示站支持中英文切换、亮暗主题、组件预览、代码示例和 API 表格。

## 快速开始

需要 Node.js 20+。在本目录执行：

```sh
npm ci
npm run dev
```

常用检查：

```sh
npm test
npm run build
git diff --check
```

`npm run build` 同时生成 `dist/` 演示站和 `lib/` 可发布组件包，包含 ES 模块、类型声明、样式以及上游许可证。

## 组件使用

在 Vue 3.5 项目中安装本地包：

```sh
npm install ../liquid-glass-vue
```

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { GlassCard, GlassRange, GlassSearch, GlassTabs } from 'liquid-glass-vue'
import 'liquid-glass-vue/style.css'

const blur = ref(2)
const tab = ref('Overview')
const query = ref('')
</script>

<template>
  <GlassCard :blur="blur">调整磨砂效果</GlassCard>
  <GlassRange v-model="blur" label="磨砂半径" :max="16" :step="0.5" />
  <GlassTabs v-model="tab" :options="['Overview', 'Details']" label="账户视图" />
  <GlassSearch v-model="query" label="搜索" />
</template>
```

`GlassRange` 使用数值 `v-model`，`GlassSwitch` 使用布尔值，`GlassTabs` 使用字符串和 `options` 数组。按钮接受原生 `click`、`disabled` 和 `type`。卡片、按钮和搜索等组件支持 `backdrop` 或默认页面采样；背景内容在原位变化时可更新 `revision`，通知玻璃重新取样。WebGL2 不可用时，控件自动使用 CSS 磨砂外观。

## 与 CoreX 联调

CoreX 位于本项目同级目录，依赖通过 `file:../liquid-glass-vue` 指向本地组件库。组件库源码变更后，CoreX 需要重新构建前端，不能只重启已经打开的安装版：

```powershell
# 组件库目录
cd ..\liquid-glass-vue
npm run build

# CoreX 目录：刷新 file: 依赖和工作区构建产物
cd ..\corex
npm install
npm run build
```

开发模式使用的是工作区源码和 `out/` 产物：

```powershell
cd ..\corex
npm run dev
```

已安装的 CoreX 使用安装目录中的 `resources\app.asar`，与工作区不是同一份文件。要验证安装版，必须重新生成并安装 Windows 包：

```powershell
cd ..\corex
npm run build:win
```

安装新版后再启动 CoreX；仅关闭并重启旧安装版不会加载刚刚构建的同级 Vue 组件库。

## GitHub Pages 演示

仓库包含 GitHub Actions 部署流程。推送到 `main` 或 `master` 后会自动构建演示站并发布到 GitHub Pages；也可以在仓库的 **Actions** 页面手动运行 `Deploy GitHub Pages`。部署 workflow 使用 GitHub Pages 官方配置生成 Vite 资源基础路径，普通项目站和用户站仓库都可以使用。

首次发布前，在 GitHub 仓库 **Settings → Pages → Build and deployment** 中将 **Source** 设为 **GitHub Actions**。工作流成功后，演示地址通常为 `https://<GitHub 用户名>.github.io/<仓库名>/`；如果仓库配置了自定义域名，则使用该域名。工作流产物仅包含 `dist/` 演示站，不包含组件库 `lib/`。

## 渲染说明

渲染引擎、弹簧和 DOM 采样器来自上游项目固定提交 [`6dedc5d`](https://github.com/bilalgursen/liquid-glass/tree/6dedc5d0e7f54b04740bf250d82dab23f9f0a72e)，许可证见 `src/upstream/LICENSE`。采样器支持文本、图片、Canvas 和常见背景；复杂 CSS 伪元素、变换和未允许跨域读取的图片存在还原限制。Vue 版保持组件 API 和主要交互，但部分上游 React 专用演示、构建链和极端 WebGL 边界行为不属于同一运行时，不能视为字节级相同。

## 目录

- `src/components/`：Vue 组件和共享玻璃层
- `src/upstream/`：上游渲染器、弹簧和采样逻辑
- `src/App.vue`：双语组件演示站
- `src/docs.ts`：演示站导航、组件说明和 Props 元数据
- `src/styles/`：组件库和演示站样式
- `dist/`：演示站构建产物
- `lib/`：组件库构建产物
