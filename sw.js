// 归途公网内测版的离线缓存（由 tool/web/pwa_finalize.py 在构建时生成 sw.js，不要手改生成的文件）。
//
// * 每个版本一份缓存：新版本在后台准备好，用户点「现在更新」后才启用；
// * 内容没变的文件（字体、引擎、图标）直接从上一个版本的缓存搬过来，不重新下载；
// * 只管程序文件。用户数据在浏览器的本地存储里，与这里无关，更新不会动它；
// * 天气等第三方请求、音频的分段请求（Safari 播放声音时用）不经过这里。
'use strict';

const VERSION = 'web-beta.1-3231ebe';
const MANIFEST = 'be64ff6d6b'; // 全部文件指纹的摘要：同一个版本号重新构建、内容变了也会换一份缓存
const CACHE = 'homeward-' + VERSION + '-' + MANIFEST;
const FILES = {"assets/AssetManifest.bin":"748d628c78adbb87","assets/AssetManifest.bin.json":"efa1465bd5a5174e","assets/FontManifest.json":"8a327d05e078342e","assets/NOTICES":"b2f95e053e5040b0","assets/assets/audio/ambience/day.m4a":"877e96f8e373000f","assets/assets/audio/ambience/night.m4a":"bd9d5fbd3b66a2aa","assets/assets/audio/ambience/rain.m4a":"9fe02ca43cc47ba8","assets/assets/audio/ambience/snow.m4a":"d97177706720fe66","assets/assets/audio/ambience/wind.m4a":"8c1202058666eff0","assets/assets/audio/music/ambient_day.m4a":"acb3fc9dba705c20","assets/assets/audio/music/ambient_night.m4a":"fb3beb65bf1902f7","assets/assets/audio/music/theme.m4a":"d420ccb18cd30785","assets/assets/audio/sfx/arrived.wav":"5d383ac131117b5f","assets/assets/audio/sfx/flip.wav":"84e8dd33e093a59a","assets/assets/audio/sfx/goal.wav":"b4d8fb8a21bd70a5","assets/assets/audio/sfx/milestone.wav":"3f181c8dee052665","assets/assets/audio/sfx/open.wav":"63fcc257041b836b","assets/assets/audio/sfx/page.wav":"9b0a7d5c6aba39f8","assets/assets/audio/sfx/punch.wav":"b02f551b01049893","assets/assets/audio/sfx/received.wav":"e63de7f9e2435876","assets/assets/audio/sfx/stamp.wav":"4c2ab744e1b10753","assets/assets/audio/sfx/tear.wav":"29b9f72e2251e973","assets/assets/audio/sfx/write.wav":"22a7f33ce3e225c8","assets/assets/brand/launch_mark.png":"e8031de094ea9c6e","assets/assets/data/cities/cities.seed.v1.json":"9ca54ca3bbc7cf68","assets/assets/data/library/.gitkeep":"da39a3ee5e6b4b0d","assets/assets/data/regions/.gitkeep":"da39a3ee5e6b4b0d","assets/assets/fonts/HSans-Medium.ttf":"6965cebeb4edfd9b","assets/assets/fonts/HSans-Regular.ttf":"bf6dcad4e2327ef8","assets/assets/fonts/HSerif-Light.ttf":"5de931f82c4fa9d3","assets/assets/fonts/HSerif-Medium.ttf":"ed1a27267d3aac9f","assets/assets/fonts/b612/B612-Bold.ttf":"922bbcc9fa6a5f18","assets/assets/fonts/b612/B612-Regular.ttf":"9b73b9f62c2e1280","assets/assets/fonts/b612/OFL.txt":"f1a186a18b8008be","assets/assets/help/en/.gitkeep":"da39a3ee5e6b4b0d","assets/assets/help/zh-Hans/.gitkeep":"da39a3ee5e6b4b0d","assets/assets/help/zh-Hant/.gitkeep":"da39a3ee5e6b4b0d","assets/fonts/MaterialIcons-Regular.otf":"5a6363b6c1650c05","assets/fonts/fallback/Roboto-Regular.ttf":"dd1b1db13ff1f721","assets/packages/cupertino_icons/assets/CupertinoIcons.ttf":"2e76c70d09fb1d8e","assets/packages/flutter_local_notifications_web/web/notifications_service_worker.js":"3c68e1fe5e7dd1d9","assets/shaders/ink_sparkle.frag":"62b1055b4fc0da06","assets/shaders/stretch_effect.frag":"4e55da261b4244de","canvaskit/canvaskit.js":"0c6310118813bdda","canvaskit/canvaskit.wasm":"be8f3627f67c99cf","canvaskit/chromium/canvaskit.js":"dff71f7181981f0d","canvaskit/chromium/canvaskit.wasm":"10918cabfe82f0f2","favicon.png":"08a7fc116cae4f5e","flutter.js":"d868a09134c9f796","flutter_bootstrap.js":"36bbbf834380026b","icons/Icon-192.png":"4694749b8670e95a","icons/Icon-512.png":"676d550868b118fd","icons/Icon-maskable-192.png":"4694749b8670e95a","icons/Icon-maskable-512.png":"676d550868b118fd","icons/apple-touch-icon.png":"f1510198dcbe557d","index.html":"789b7e460953b121","main.dart.js":"7d66b4d3c26cd6af","manifest.json":"016363c184d0312b"}; // 路径 → 内容指纹
const CORE = ["index.html", "flutter_bootstrap.js", "flutter.js", "main.dart.js", "manifest.json", "assets/AssetManifest.bin", "assets/AssetManifest.bin.json", "assets/FontManifest.json"]; // 启动必需、每个版本都会变：安装新版本时下载
const SCOPE = self.registration.scope;
const abs = (p) => new URL(p, SCOPE).href;
const rel = (u) => {
  const s = u.split('#')[0].split('?')[0];
  return s.startsWith(SCOPE) ? s.slice(SCOPE.length) : null;
};

async function stamp(resp, hash) {
  const headers = new Headers(resp.headers);
  headers.set('x-hw-hash', hash || '');
  return new Response(await resp.blob(), { status: resp.status, statusText: resp.statusText, headers });
}

async function fromOld(url, hash) {
  for (const key of await caches.keys()) {
    if (!key.startsWith('homeward-') || key === CACHE) continue;
    const hit = await (await caches.open(key)).match(url);
    if (hit && hit.headers.get('x-hw-hash') === hash) return hit;
  }
  return null;
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (const [path, hash] of Object.entries(FILES)) {
      const old = await fromOld(abs(path), hash);
      if (old) await cache.put(abs(path), old);
    }
    for (const path of CORE) {
      if (await cache.match(abs(path))) continue;
      const resp = await fetch(abs(path) + '?v=' + encodeURIComponent(VERSION), { cache: 'no-store' });
      if (!resp.ok) throw new Error('precache failed: ' + path);
      await cache.put(abs(path), await stamp(resp, FILES[path]));
    }
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('homeward-') && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (data === 'skipWaiting') {
    self.skipWaiting();
    return;
  }
  // 第一次打开时页面自己已经下载过的文件：放进缓存（多半直接从浏览器的 HTTP 缓存取，不再下载）
  if (data && data.type === 'cache' && Array.isArray(data.urls)) {
    event.waitUntil((async () => {
      const cache = await caches.open(CACHE);
      for (const u of data.urls) {
        const path = rel(u);
        if (path === null || !(path in FILES) || (await cache.match(abs(path)))) continue;
        try {
          const resp = await fetch(abs(path));
          if (resp.ok) await cache.put(abs(path), await stamp(resp, FILES[path]));
        } catch (e) {}
      }
    })());
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const path = rel(req.url);
  if (path === null || path === 'sw.js' || path === 'version.json') return;
  const nav = req.mode === 'navigate' || path === '';
  const known = nav ? 'index.html' : path;
  if (!(known in FILES)) return; // 不认识的地址（例如缺字时的后备字体）直接走网络
  const key = abs(known);
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(key);
    if (hit) return hit;
    try {
      const resp = await fetch(req);
      if (resp.ok) event.waitUntil(stamp(resp.clone(), FILES[known]).then((r) => cache.put(key, r)).catch(() => {}));
      return resp;
    } catch (e) {
      const fallback = nav ? await cache.match(abs('index.html')) : null;
      if (fallback) return fallback;
      throw e;
    }
  })());
});
