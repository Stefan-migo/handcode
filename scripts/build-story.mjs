import {build} from 'esbuild';
await build({
  entryPoints: ['story-src/scroll.tsx'], outfile: 'dist/assets/story-scroll.js',
  bundle: true, minify: true, format: 'esm', target: ['es2020'],
  jsx: 'automatic', define: {'process.env.NODE_ENV': '"production"'},
  legalComments: 'eof',
});
console.log('Built HandCode scroll story.');
