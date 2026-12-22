/* 알람 테스트: 알람이 오면 화면에 띄우고, 누르면 페이지를 연다 */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data.json(); } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.title || '알람', { body: d.body || '', icon: '../icon-512.png' }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((c) => (c.length ? c[0].focus() : self.clients.openWindow('./'))));
});
