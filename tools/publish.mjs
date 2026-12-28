import fs from 'node:fs';
import path from 'node:path';
import dns from 'node:dns';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pubDir = path.join(root, 'publish');
const DOMAIN = 'chenyuan-wendao-888.surge.sh';

// Bypass local proxy fake-IP DNS for surge.sh
const origLookup = dns.lookup.bind(dns);
const resolver = new dns.Resolver();
resolver.setServers(['223.5.5.5', '119.29.29.29']);
dns.lookup = function (hostname, options, callback) {
  if (typeof options === 'function') { callback = options; options = {}; }
  if (hostname === 'surge.sh' || hostname.endsWith('.surge.sh')) {
    resolver.resolve4(hostname, (err, addrs) => {
      if (err || !addrs || !addrs.length) return callback(err || new Error('DNS lookup failed'));
      if (options && options.all) return callback(null, addrs.map(a => ({ address: a, family: 4 })));
      callback(null, addrs[0], 4);
    });
    return;
  }
  return origLookup(hostname, options, callback);
};

fs.mkdirSync(pubDir, { recursive: true });
for (const f of ['index.html', 'version.js', 'manifest.webmanifest', 'sw.js', 'icon-192.png', 'icon-512.png', 'author-config.js']) {
  fs.copyFileSync(path.join(root, f), path.join(pubDir, f));
}
fs.copyFileSync(path.join(root, 'index.html'), path.join(pubDir, '200.html'));
fs.writeFileSync(path.join(pubDir, 'CNAME'), DOMAIN + '\n', 'ascii');

const account = JSON.parse(fs.readFileSync(path.join(root, '.deploy', 'credentials.json'), 'utf8'));
const env = { ...process.env, SURGE_LOGIN: account.email, SURGE_TOKEN: account.token };
const localSurge = 'E:/npm-global/node_modules/surge/bin/surge';
const res = spawnSync(process.execPath, ['--require', path.join(root, '.deploy', 'dns-patch.cjs'), localSurge, pubDir, DOMAIN], {
  stdio: 'inherit', env
});
if (res.status !== 0) {
  console.error('发布失败，请检查网络或联系协助。');
  process.exit(res.status || 1);
}
console.log('\n已更新到正式网址：https://' + DOMAIN);
