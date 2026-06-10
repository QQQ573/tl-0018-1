import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    server: {
      host: '0.0.0.0',
      port: 5173,
    },
    define: {
      'import.meta.env.VITE_MODEL_CDN_PREFIX': JSON.stringify(env.VITE_MODEL_CDN_PREFIX || '/models/'),
      'import.meta.env.VITE_DRACO_DECODER_PATH': JSON.stringify(env.VITE_DRACO_DECODER_PATH || '/draco/'),
    },
    build: {
      outDir: 'dist',
      sourcemap: mode !== 'production',
      rollupOptions: {
        output: {
          manualChunks: {
            three: ['three'],
          }
        }
      }
    }
  }
})
