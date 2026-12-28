import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'legacy/v5.2-baseline/index.html'), 'utf8');

fs.mkdirSync(path.join(root, 'src/base'), { recursive: true });
fs.mkdirSync(path.join(root, 'src/styles'), { recursive: true });

const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/g;
let m;
const baseNames = {
  'core': 'core_v1.js',
  'v3_data.js': 'v3_data.js',
  'v3_core.js': 'v3_core.js',
  'v3_map.js': 'v3_map.js',
  'v3_social.js': 'v3_social.js',
  'v3_craft.js': 'v3_craft.js',
  'v3_ui_views.js': 'v3_ui_views.js',
  'v3_ui_boot.js': 'v3_ui_boot.js',
  'v31_data.js': 'v31_data.js',
  'v31_systems.js': 'v31_systems.js',
  'v31_ui.js': 'v31_ui.js',
  'v32_ui.js': 'v32_ui.js',
};
const extracted = [];
while ((m = scriptRe.exec(html))) {
  const attrs = m[1];
  if (attrs.includes('src=')) continue;
  const mod = (attrs.match(/data-v3-module="([^"]+)"/) || [])[1] || '';
  if (mod === 'v321_polish.js') continue;
  const key = mod || (attrs.trim() === '' ? 'core' : '');
  if (key && key in baseNames) {
    const name = baseNames[key];
    fs.writeFileSync(path.join(root, 'src/base', name), m[2].trim() + '\n');
    extracted.push(name);
  }
}
console.log('Extracted base scripts:', extracted.join(', '));

const styleRe = /<style\b([^>]*)>([\s\S]*?)<\/style>/g;
const styles = [];
let idx = 0;
while ((m = styleRe.exec(html))) {
  idx++;
  const id = (m[1].match(/id="([^"]+)"/) || [])[1] || ('base-' + idx);
  const file = `style-${idx}-${id}.css`;
  fs.writeFileSync(path.join(root, 'src/styles', file), m[2].trim() + '\n');
  styles.push({ file, id: m[1].includes('id=') ? id : '' });
}
fs.writeFileSync(path.join(root, 'src/styles/manifest.json'), JSON.stringify(styles, null, 2));

const bodyStart = html.indexOf('<body');
const bodyOpenEnd = html.indexOf('>', bodyStart) + 1;
const firstInlineScript = html.indexOf('<script>', bodyOpenEnd);
const domEnd = firstInlineScript !== -1 ? firstInlineScript : html.indexOf('</body>');
const bodyOpenTag = html.slice(bodyStart, bodyOpenEnd);
const inner = html.slice(bodyOpenEnd, domEnd).trim();
const closeBodyIdx = html.lastIndexOf('</body>');
const tailAfterScripts = html.slice(html.lastIndexOf('</script>', closeBodyIdx) + '</script>'.length, closeBodyIdx).trim();
const nonScriptHtml = html.slice(firstInlineScript, closeBodyIdx).replace(/<script[^>]*>[\s\S]*?<\/script>/g, '').replace(/<style[^>]*>[\s\S]*?<\/style>/g, '').trim();
console.log('Non-script HTML between scripts len:', nonScriptHtml.length, nonScriptHtml.slice(0, 300));
fs.writeFileSync(path.join(root, 'src/template.html'), `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">
<meta name="theme-color" content="#f5f2ea">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<title>尘缘问道 · 自由探索修仙</title>
<link rel="manifest" href="./manifest.webmanifest">
<link rel="icon" href="./icon-192.png">
<link rel="apple-touch-icon" href="./icon-192.png">
<script src="./version.js"></script>
<script src="./author-config.js"></script>
<!--CY_STYLES-->
</head>
${bodyOpenTag}
${inner}
<!--CY_BODY_END-->
</body>
</html>
`);
console.log('Template written. inner len:', inner.length);
