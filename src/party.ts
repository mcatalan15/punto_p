// TEMPORARY birthday surprise. Remove with: src/party.ts, src/party.css, public/party/, and the import line in main.ts.
import { gsap } from 'gsap';
import './party.css';

const BASE = import.meta.env.BASE_URL + 'party/';
const PHOTOS = [
  '02ab2e48-a42d-47fe-9a15-2ecbec76ad8e.jpg',
  '4c61b40b-1584-4fa8-a7ab-ab2505837b80.jpg',
  '5a5aa854-0faa-432a-8ae9-41ebf657f02d.jpg',
  '7a2811a3-0210-411a-98f6-a702b18490cc.jpg',
  '7d5462ef-5cd1-423e-8df9-1820f09efb20.jpg',
  '89744bcb-41b6-4900-b8e4-371931654566.jpg',
  '90f2126e-ab2f-4a8a-9e47-d12b5b683567.jpg',
  'ea880c90-302a-4c6e-a2a4-03e1042cf7a8.jpg',
  'f2f4b99a-dfb3-4b0d-ab95-f0378eaba708.jpg',
  'IMG_0286.JPG',
  'IMG_2574.JPG',
  'IMG_4216.jpeg',
  'IMG_4220.jpeg',
  'IMG_6033.jpeg',
];
const TRACKS = ['audio1.mp3', 'audio2.mp3', 'audio3.mp3', 'audio4.mp3'];

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

// ---- Overlay with start button (needed so the browser allows audio) ----
const root = document.createElement('div');
root.id = 'party';
root.innerHTML = `
  <h1 class="party-title">¡FELIZ CUMPLE!</h1>
  <button class="party-start" type="button">🎉 Toca para la sorpresa 🎉</button>
`;
document.body.appendChild(root);

// ---- Motions: each returns a GSAP tween that plays once on the photo ----
const motions: ((el: HTMLElement) => gsap.core.Tween)[] = [
  // spin
  (el) => gsap.to(el, { rotation: '+=720', duration: 1.4, ease: 'back.inOut(1.5)' }),
  // bounce up and down
  (el) => gsap.to(el, { y: '-=60', duration: 0.3, yoyo: true, repeat: 5, ease: 'power1.out' }),
  // grow big, then settle
  (el) => gsap.to(el, { scale: 2, duration: 0.6, yoyo: true, repeat: 1, ease: 'elastic.out(1,0.4)' }),
  // wobble
  (el) => gsap.to(el, { rotation: 15, duration: 0.12, yoyo: true, repeat: 9, ease: 'sine.inOut' }),
  // drift across the screen
  (el) => gsap.to(el, { x: () => rand(-25, 25) + 'vw', y: () => rand(-15, 15) + 'vh', duration: 1.8, yoyo: true, repeat: 1, ease: 'sine.inOut' }),
  // shake
  (el) => gsap.to(el, { x: '+=18', duration: 0.05, yoyo: true, repeat: 11, ease: 'none' }),
];

// ---- One photo's endless life: appear somewhere, move, vanish, repeat ----
function place(el: HTMLElement) {
  gsap.set(el, {
    left: rand(-5, 80) + '%',
    top: rand(-5, 75) + '%',
    width: rand(22, 40) + 'vmin',
    height: rand(22, 40) + 'vmin',
    rotation: rand(-20, 20),
    x: 0,
    y: 0,
    zIndex: Math.random() < 0.2 ? 5 : 1, // some photos sit on top
  });
}

function cycle(el: HTMLElement) {
  place(el);
  const tl = gsap.timeline({ onComplete: () => cycle(el) });
  tl.fromTo(el, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2)' })
    .add(pick(motions)(el))
    .add(pick(motions)(el))
    .to(el, { scale: 0, opacity: 0, duration: 0.4, ease: 'back.in(2)', delay: rand(0.3, 1.2) })
    .to({}, { duration: rand(0.2, 1.2) }); // short gap before reappearing
}

// ---- Playlist: audio1..audio4, loops forever ----
const audio = new Audio();
// Random order: shuffle once per pass, reshuffle each time the list wraps.
function shuffled<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
let order = shuffled(TRACKS);
let pos = 0;
function playTrack(i: number) {
  pos = i;
  audio.src = BASE + 'audio/' + order[pos];
  audio.play().catch(() => {});
}
audio.addEventListener('ended', () => {
  if (pos + 1 >= order.length) {
    order = shuffled(TRACKS);
    playTrack(0);
  } else {
    playTrack(pos + 1);
  }
});

// ---- Start: music + every photo at once ----
root.querySelector<HTMLButtonElement>('.party-start')!.addEventListener('click', () => {
  root.querySelector('.party-start')!.remove();
  root.classList.add('running');

  // Pop the photos in with staggered delays so they appear all over
  PHOTOS.forEach((name, i) => {
    const img = document.createElement('img');
    img.className = 'party-photo';
    img.src = BASE + 'photos/' + name;
    img.alt = '';
    root.appendChild(img);
    gsap.delayedCall(i * 0.15, () => cycle(img));
  });

  // Title keeps bouncing
  gsap.to('.party-title', { y: -25, rotation: 3, duration: 0.5, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  // Random "spotlight": a random photo grows big and shakes every few seconds
  setInterval(() => {
    const photos = root.querySelectorAll<HTMLElement>('.party-photo');
    const el = pick(Array.from(photos));
    gsap.timeline()
      .to(el, { zIndex: 20, scale: 1.8, duration: 0.4, ease: 'back.out(2)' })
      .to(el, { x: '+=14', duration: 0.05, yoyo: true, repeat: 7, ease: 'none' })
      .to(el, { scale: 1, duration: 0.4, ease: 'power2.in' })
      .set(el, { zIndex: 1 });
  }, 3000);

  playTrack(0);
});
