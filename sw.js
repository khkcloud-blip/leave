/* 휴가앱 폰 알람: 알람이 오면 띄우고, 누르면 연다. (화면 저장은 하지 않음 → 앱은 늘 새 화면) */
const LINK = /^https?:\/\/10\.74\.36\.43(:\d+)?(\/|$)/;   // 알람이 열 수 있는 바깥 주소: 회사 서버PC만
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json(); } catch (x) {}
  e.waitUntil(self.registration.showNotification(String(d.title || '알림'), {
    body: String(d.body || ''), icon: 'icon-512.png', data: { link: LINK.test(d.link || '') ? d.link : '' }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const link = (e.notification.data || {}).link;
  e.waitUntil(link ? self.clients.openWindow(link)
    : self.clients.matchAll({ type: 'window' }).then(c => (c.length ? c[0].focus() : self.clients.openWindow('./'))));
});
