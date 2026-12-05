import {defineConfig} from 'vite';
import motionCanvasImport from '@motion-canvas/vite-plugin';
import ffmpegImport from '@motion-canvas/ffmpeg';

// These packages publish CommonJS entry points. Unwrap the default export
// when Vite loads them from this ESM configuration file.
const motionCanvas = ((motionCanvasImport as any).default ?? motionCanvasImport) as typeof motionCanvasImport;
const ffmpeg = ((ffmpegImport as any).default ?? ffmpegImport) as typeof ffmpegImport;

export default defineConfig({
  plugins: [motionCanvas(), ffmpeg()],
  server: {
    host: '0.0.0.0',
    port: 9000,
    strictPort: true,
  },
});
