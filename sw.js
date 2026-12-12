/**
 * Service worker ของเกาะนักวางแผน (ใช้เฉพาะหน้าเว็บบน GitHub Pages)
 * - หน้าเกม (index.html): ดึงจากเน็ตก่อน ได้ของใหม่ทุกครั้งที่ออนไลน์ ถ้าไม่มีเน็ตใช้ฉบับที่จำไว้ (เล่นกับบอทได้)
 * - ภาพในเกมและไอคอน: จำไว้ในเครื่องตั้งแต่ติดตั้ง เปิดครั้งต่อไปเร็วขึ้น
 * - คำขอไปเซิร์ฟเวอร์เกม (script.google.com) และไฟล์จากเว็บอื่น: ไม่ยุ่ง
 * VERSION สร้างตอน build จากเนื้อหาไฟล์ เปลี่ยนเมื่อไฟล์ใดเปลี่ยน แล้วเครื่องจะโหลดชุดใหม่เอง
 * ผู้พัฒนาระบบ: นายนิมิต ศรีวัฒนะ โรงเรียนเทพศิรินทร์พุแค สระบุรี
 */

const VERSION = '43507f1a04';
const CACHE = `kohpuerto-${VERSION}`;
const ASSETS = ["logo.png","apple-touch-icon.png","icon-192.png","icon-512.png","icon-maskable-512.png","manifest.json","img/board.webp","img/buildings.webp","img/colship.webp","img/face00.webp","img/face01.webp","img/face02.webp","img/face03.webp","img/face04.webp","img/face05.webp","img/face06.webp","img/face07.webp","img/face08.webp","img/face09.webp","img/face10.webp","img/face11.webp","img/face12.webp","img/face13.webp","img/face14.webp","img/face15.webp","img/face16.webp","img/face17.webp","img/face18.webp","img/face19.webp","img/face20.webp","img/face21.webp","img/face22.webp","img/face23.webp","img/g-coffee.webp","img/g-corn.webp","img/g-indigo.webp","img/g-sugar.webp","img/g-tobacco.webp","img/harbour.webp","img/rock.webp","img/ship6.webp","img/ship7.webp","img/ship8.webp","img/t-coffee.webp","img/t-corn.webp","img/t-indigo.webp","img/t-quarry.webp","img/t-sugar.webp","img/t-tobacco.webp","img/trade.webp"];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(['./', ...ASSETS])).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('kohpuerto-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // หน้าเกม: เน็ตก่อน (ได้ฉบับล่าสุดเสมอ) ถ้าออฟไลน์ใช้ฉบับที่จำไว้ ลิงก์ ?room=… ใช้หน้าเดียวกัน
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put('./', copy));
        }
        return res;
      })
      .catch(() => caches.match('./')));
    return;
  }

  // ภาพ ไอคอน manifest: ใช้ที่จำไว้ก่อน ไม่มีค่อยโหลดแล้วเก็บ
  event.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok && res.type === 'basic') {
      const copy = res.clone();
      caches.open(CACHE).then((cache) => cache.put(req, copy));
    }
    return res;
  })));
});
