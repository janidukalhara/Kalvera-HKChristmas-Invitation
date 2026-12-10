import { build } from 'esbuild';
import { writeCalendar } from './make-calendar.mjs';
writeCalendar();
await build({
  entryPoints: { invite: 'src/main.jsx' },
  format: 'esm',
  splitting: true,
  bundle: true,
  minify: true,
  jsx: 'automatic',
  outdir: 'dist',
  chunkNames: 'chunks/[name]-[hash]',
  target: 'es2020',
  define: { 'process.env.NODE_ENV': '"production"' }
});
