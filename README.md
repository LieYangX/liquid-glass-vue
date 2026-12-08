# Liquid Glass Vue

独立 Vue 3 组件库和本地展示台。首版移植按钮、卡片、分段选择、开关、滑块，以及用于自定义外观的 `LiquidGlass` 基础层。

```sh
npm ci
npm run dev
npm test
npm run build
```

构建生成 `dist/` 演示页和 `lib/` ES 模块、类型声明、样式及上游许可证。在同级 Vue 3.5 项目中可运行 `npm install ../liquid-glass-vue`，然后使用组件：

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { GlassCard, GlassRange } from 'liquid-glass-vue'
import 'liquid-glass-vue/style.css'
const blur = ref(2)
</script>

<template>
  <GlassCard :blur="blur">调整磨砂效果</GlassCard>
  <GlassRange v-model="blur" label="磨砂半径" :max="16" :step="0.5" />
</template>
```

`GlassRange` 使用数值 `v-model`，`GlassSwitch` 使用布尔值，`GlassTabs` 使用字符串和 `options` 数组。按钮接受原生 `click`、`disabled` 和 `type`。卡片与按钮可传 `backdrop` 指定背景 DOM 元素，或使用默认的页面采样。背景内容在原位变化时，更新 `revision` 通知玻璃重新取样。WebGL2 不可用时，控件自动使用 CSS 磨砂背景。

渲染引擎、弹簧和 DOM 采样器来自 [bilalgursen/liquid-glass 固定版本](https://github.com/bilalgursen/liquid-glass/tree/6dedc5d0e7f54b04740bf250d82dab23f9f0a72e)，见 `src/upstream/LICENSE`。采样器能绘制文本、图片、Canvas 和常见背景，复杂的 CSS 伪元素、变换和未允许跨域读取的图片有还原限制。
