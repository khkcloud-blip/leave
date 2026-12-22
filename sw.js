/* 휴가앱 폰 알람: 알람이 오면 띄우고 내용을 폰에 남겨 둠. 누르면 휴가앱이 열려 내용과 [열기] 버튼을 보여줌
   (아이폰이 알람에서 다른 주소를 바로 못 열어서). 화면 파일은 저장하지 않음 → 앱은 늘 새 화면 */
const LINK = /^https?:\/\/10\.74\.36\.43(:\d+)?(\/|$)/;   // 알람이 열 수 있는 바깥 주소: 회사 서버PC만
const BOX = 'alarm', KEEP = 300;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

const clean = d => ({ title: String(d.title || '알림'), body: String(d.body || ''), link: LINK.test(d.link || '') ? d.link : '', at: String(d.at || '') });
async function tell() { for (const c of await self.clients.matchAll({ type: 'window', includeUncontrolled: true })) c.postMessage('alarm'); }

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json(); } catch (x) {}
  const list = (Array.isArray(d.items) && d.items.length ? d.items : [d]).map(clean), head = clean(d);
  e.waitUntil((async () => {
    try {
      const box = await caches.open(BOX), now = Date.now();
      // 먼저 온 것(i가 큰 것)일수록 이름이 앞서게: 최근 것부터 보여주기 위해
      await Promise.all(list.map((x, i) => box.put(`alarm-${now}-${String(999 - i).padStart(3, '0')}`, new Response(JSON.stringify(x)))));
      const old = (await box.keys()).map(r => r.url).sort().slice(0, -KEEP);
      await Promise.all(old.map(u => box.delete(u)));
    } catch (x) {}
    await Promise.all([self.registration.showNotification(head.title, { body: head.body, icon: 'icon-512.png' }), tell()]);
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(async c => { if (c.length) { await c[0].focus(); await tell(); } else await self.clients.openWindow('./'); }));
});
