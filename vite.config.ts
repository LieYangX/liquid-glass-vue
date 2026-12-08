import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'VITE_')

  return {
    plugins: [vue()],
    build: mode === 'library' ? {
      outDir: 'lib',
      lib: { entry: 'src/index.ts', formats: ['es'], fileName: () => 'index.js', cssFileName: 'style' },
      rollupOptions: { external: ['vue'] },
    } : {},
    base: mode === 'library' ? './' : (env.VITE_BASE_PATH || './'),
  }
})
