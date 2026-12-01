export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

// TikTok 9:16 Safe Zone bounds
export const SAFE_ZONE = {
  left: 62,
  right: 956,
  top: 108,
  bottom: 1598,
  width: 894,
  height: 1490,
};

// Palette inspired by @ayahitoo_ (Clean Tech / SaaS Hybrid)
export const PALETTE = {
  darkBg: '#0D1017',
  darkCard: '#161B26',
  lightBg: '#F4F7FC',
  lightSurface: '#FFFFFF',
  lightBorder: '#E2E8F0',
  textDark: '#0F172A',
  textMuted: '#64748B',
  textLight: '#F8FAFC',
  blue: '#1D63FF',
  blueSoft: '#EBF2FF',
  blueGlow: 'rgba(29, 99, 255, 0.38)',
  orange: '#FF5A1F',
  orangeSoft: '#FFF1EB',
  green: '#10B981',
};

// 85.467s = 2564 frames @ 30fps
export const TOTAL_FRAMES = 2564;

// Scene boundaries (frames) aligned to 49351.mp4 spoken beats
export const SCENES = {
  hook: {from: 0, duration: 480},          // 0.0s - 16.0s: Talking head + floating DoF badges
  download: {from: 480, duration: 315},    // 16.0s - 26.5s: App Store search (49353) + Google login (49356)
  campaigns: {from: 795, duration: 255},   // 26.5s - 35.0s: 3D tilted campaign grid (49355)
  eminaMath: {from: 1050, duration: 360},  // 35.0s - 47.0s: Emina Rp4.000/1K -> Rp4.000.000 UMR math
  workflow: {from: 1410, duration: 345},   // 47.0s - 58.5s: 3-Step SaaS card (Join -> Brief & Edit -> Post)
  withdraw: {from: 1755, duration: 375},   // 58.5s - 71.0s: Wallet & Withdraw (49357 + 49349.png + e-wallet pills)
  cta: {from: 2130, duration: 434},        // 71.0s - 85.47s: Talking head -> Comment "BELAJAR" prompt bar -> Follow
} as const;

export const ASSETS = {
  talkingHead: 'assets/49351.mp4', // Place 49351.mp4 here before rendering
  talkingHeadAudio: 'assets/49351-audio.m4a', // VO track split out of 49351.mp4
  appStoreSearch: 'assets/49353.mp4',
  appStoreReview: 'assets/49354.mp4',
  campaignsScroll: 'assets/49355.mp4',
  googleLogin: 'assets/49356.mp4',
  withdrawFlow: 'assets/49357.mp4',
  walletScreenshot: 'assets/49349.png',
};

export const SFX_CUES: Array<{frame: number; name: 'pop' | 'click' | 'whoosh' | 'chime' | 'coin' | 'type'; volume?: number}> = [
  {frame: 8, name: 'pop', volume: 0.45},
  {frame: 135, name: 'pop', volume: 0.4},
  {frame: 195, name: 'pop', volume: 0.4},
  {frame: 270, name: 'chime', volume: 0.4},
  {frame: 330, name: 'pop', volume: 0.4},
  {frame: 480, name: 'whoosh', volume: 0.55},
  {frame: 515, name: 'type', volume: 0.35},
  {frame: 530, name: 'type', volume: 0.35},
  {frame: 545, name: 'type', volume: 0.35},
  {frame: 615, name: 'whoosh', volume: 0.45},
  {frame: 645, name: 'click', volume: 0.5},
  {frame: 690, name: 'pop', volume: 0.4},
  {frame: 795, name: 'whoosh', volume: 0.55},
  {frame: 860, name: 'click', volume: 0.45},
  {frame: 1050, name: 'whoosh', volume: 0.55},
  {frame: 1140, name: 'pop', volume: 0.45},
  {frame: 1230, name: 'coin', volume: 0.55},
  {frame: 1320, name: 'chime', volume: 0.45},
  {frame: 1410, name: 'whoosh', volume: 0.55},
  {frame: 1470, name: 'click', volume: 0.5},
  {frame: 1550, name: 'pop', volume: 0.45},
  {frame: 1640, name: 'chime', volume: 0.45},
  {frame: 1755, name: 'whoosh', volume: 0.55},
  {frame: 1840, name: 'click', volume: 0.5},
  {frame: 1940, name: 'pop', volume: 0.4},
  {frame: 1970, name: 'pop', volume: 0.4},
  {frame: 2000, name: 'pop', volume: 0.4},
  {frame: 2040, name: 'coin', volume: 0.55},
  {frame: 2130, name: 'whoosh', volume: 0.5},
  {frame: 2205, name: 'whoosh', volume: 0.55},
  {frame: 2280, name: 'click', volume: 0.5},
  {frame: 2340, name: 'chime', volume: 0.5},
  {frame: 2490, name: 'pop', volume: 0.45},
];
