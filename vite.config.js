import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0', // 监听所有 IPv4 地址（包括 127.0.0.1 和局域网）
    port: 5173,      // 可选：显式指定端口（默认就是 5173）
  },
})