const esbuild = require('esbuild');
const path = require('path');

async function build() {
  console.log('Building BETSONLY with esbuild...');
  
  await esbuild.build({
    entryPoints: [path.join(__dirname, 'src/main.js')],
    bundle: true,
    outfile: path.join(__dirname, 'public/bundle.js'),
    format: 'iife',
    globalName: 'BETSONLY',
    target: 'es2020',
    platform: 'browser',
    minify: true,
    sourcemap: true,
    resolveExtensions: ['.js', '.mjs'],
    mainFields: ['browser', 'module', 'main'],
    define: {
      'process.env.NODE_ENV': '"production"'
    },
    external: ['chart.js']
  });
  
  console.log('Build complete!');
}

build().catch(() => process.exit(1));