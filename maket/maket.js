// Kesit maketi: katları çeker, tablayı imlece göre eğer, sekme gizlenince salınımı durdurur.
const sahne = document.querySelector('[data-maket]');
const anahtar = document.getElementById('kat-anahtari');
const mat = document.querySelector('.kesim-mati');
const egimKatmani = document.querySelector('.maket-egim');
const tabla = document.querySelector('.tabla');
const yigin = document.querySelector('.kat-yigini');
const sakinHareket = matchMedia('(prefers-reduced-motion: reduce)');

function kesitiCevir(acik) {
  sahne.dataset.kesit = acik ? 'acik' : 'kapali';
  anahtar.setAttribute('aria-pressed', acik ? 'true' : 'false');
  anahtar.querySelector('.anahtar-yazi').textContent = acik ? 'Sıradaki perde: katlar yuvada' : 'Sıradaki perde: katlar dışarıda';
}

if (sahne && anahtar) {
  anahtar.hidden = false;
  if (sakinHareket.matches) {
    kesitiCevir(true);
  } else {
    kesitiCevir(false);
    requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => kesitiCevir(true), 450)));
  }
  anahtar.addEventListener('click', () => kesitiCevir(sahne.dataset.kesit !== 'acik'));

  const perdeyiAyarla = () => sahne.toggleAttribute('data-perde', document.hidden);
  document.addEventListener('visibilitychange', perdeyiAyarla);
  perdeyiAyarla();

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((gozlemler) => {
      gozlemler.forEach(({ target, isIntersecting }) => target.toggleAttribute('data-uzakta', !isIntersecting));
    }).observe(sahne);
  }
}

let imlecIzi = null;
let kareSirasi = 0;

function tablayiEg() {
  kareSirasi = 0;
  if (!imlecIzi) return;
  egimKatmani.style.setProperty('--yatis', `${imlecIzi.yatis.toFixed(2)}deg`);
  tabla.style.setProperty('--donus', `${imlecIzi.donus.toFixed(2)}deg`);
}

if (mat && egimKatmani && tabla) {
  mat.addEventListener('pointermove', (iz) => {
    if (sakinHareket.matches || iz.pointerType === 'touch') return;
    const kutu = mat.getBoundingClientRect();
    imlecIzi = {
      donus: ((iz.clientX - kutu.left) / kutu.width - 0.5) * 16,
      yatis: ((iz.clientY - kutu.top) / kutu.height - 0.5) * -9,
    };
    if (!kareSirasi) kareSirasi = requestAnimationFrame(tablayiEg);
  });
  mat.addEventListener('pointerleave', () => {
    imlecIzi = { donus: 0, yatis: 0 };
    if (!kareSirasi) kareSirasi = requestAnimationFrame(tablayiEg);
  });
}

if (yigin && 'IntersectionObserver' in window && !sakinHareket.matches) {
  yigin.dataset.serim = 'bekliyor';
  const dilimGozcusu = new IntersectionObserver((gozlemler) => {
    gozlemler.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      target.classList.add('dilim-yerinde');
      dilimGozcusu.unobserve(target);
    });
  }, { rootMargin: '0px 0px -6% 0px' });
  yigin.querySelectorAll('.dilim').forEach((dilim) => dilimGozcusu.observe(dilim));
}
