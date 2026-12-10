// BETSONLY Build Script
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const srcDir = path.join(__dirname, 'src');
const publicDir = path.join(__dirname, 'public');
const distDir = path.join(__dirname, 'dist');

async function build() {
  console.log('Building BETSONLY...');
  
  // Clean dist directory
  if (fs.existsSync(distDir)) {
    fs.rmSync(distDir, { recursive: true });
  }
  fs.mkdirSync(distDir, { recursive: true });
  
  // Copy public assets
  copyDir(publicDir, distDir);
  
  // Bundle JavaScript (simple concatenation for now)
  const jsFiles = [
    'utils/event-emitter.js',
    'utils/constants.js',
    'utils/helpers.js',
    'services/odds-service.js',
    'services/swarm-router.js',
    'charts/chart-manager.js',
    'components/ui-components.js',
    'app.js',
    'main.js'
  ];
  
  let bundle = '';
  for (const file of jsFiles) {
    const content = fs.readFileSync(path.join(srcDir, file), 'utf-8');
    bundle += `// ${file}\n${content}\n\n`;
  }
  
  fs.writeFileSync(path.join(distDir, 'bundle.js'), bundle);
  
  // Update index.html to use bundle
  let indexHtml = fs.readFileSync(path.join(publicDir, 'index.html'), 'utf-8');
  indexHtml = indexHtml.replace(
    '<script type="module" src="/src/main.js"></script>',
    '<script src="/bundle.js"></script>'
  );
  fs.writeFileSync(path.join(distDir, 'index.html'), indexHtml);
  
  console.log('Build complete!');
}

function copyDir(src, dest) {
  const entries = fs.readdirSync(src, { withFileTypes: true });
  
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    
    if (entry.isDirectory()) {
      fs.mkdirSync(destPath, { recursive: true });
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

build().catch(console.error);