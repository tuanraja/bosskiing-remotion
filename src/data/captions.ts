export interface CaptionWord {
  text: string;
  startFrame: number;
  endFrame: number;
}

export interface CaptionPage {
  startFrame: number;
  endFrame: number;
  words: CaptionWord[];
}

function makePage(startSec: number, endSec: number, words: string[]): CaptionPage {
  const startFrame = Math.round(startSec * 30);
  const endFrame = Math.round(endSec * 30);
  const total = Math.max(1, endFrame - startFrame);
  const perWord = total / words.length;
  return {
    startFrame,
    endFrame,
    words: words.map((text, idx) => ({
      text,
      startFrame: Math.round(startFrame + idx * perWord),
      endFrame: Math.round(startFrame + (idx + 1) * perWord),
    })),
  };
}

// Timings transcribed from the final talking-head VO (49351.mp4, 85.47s).
// Every page starts and ends on the spoken beat so captions stay lip-synced.
export const CAPTION_PAGES: CaptionPage[] = [
  // 0.0 - 4.3s: Intro
  makePage(0.05, 1.8, ['Gue', 'Bosking', 'dan', 'ini']),
  makePage(1.8, 3.0, ['cara', 'gue', 'punya', '100', 'juta']),
  makePage(3.0, 4.3, ['pertama', 'di', 'umur', '18', 'tahun']),

  // 4.3 - 7.3s: Full-time creator
  makePage(4.3, 6.0, ['Jadi', 'gue', 'adalah', 'full-time']),
  makePage(6.0, 7.3, ['content', 'creator', 'dan', 'clipper']),

  // 7.3 - 10.5s: Gaji manager
  makePage(7.3, 9.0, ['Perbulannya', 'gue', 'bisa', 'dibayar']),
  makePage(9.0, 10.5, ['setara', 'gaji', 'manager']),

  // 10.5 - 13.6s: Modal HP kentang
  makePage(10.5, 12.0, ['Dan', 'itu', 'semua', 'gue', 'lakuin']),
  makePage(12.0, 13.6, ['cuma', 'modal', 'HP', 'kentang']),

  // 13.6 - 16.5s: Sini gue ajarin
  makePage(13.6, 15.0, ['Kalau', 'lo', 'mau', 'tau', 'caranya']),
  makePage(15.0, 16.5, ['sini', 'gue', 'ajarin']),

  // 16.5 - 20.9s: Cari konten.com
  makePage(16.5, 18.6, ['Pertama,', 'tinggal', 'ketik', 'aja']),
  makePage(18.6, 20.9, ['konten.com', 'di', 'App', 'Store']),

  // 20.9 - 23.6s: Daftar akun Google
  makePage(20.9, 22.3, ['Terus', 'tinggal', 'daftar', 'aja']),
  makePage(22.3, 23.6, ['pake', 'akun', 'Google', 'kalian']),

  // 23.6 - 26.7s: Sambung sosmed
  makePage(23.6, 25.2, ['Terus', 'sambungin', 'akun', 'sosmed']),
  makePage(25.2, 26.7, ['yang', 'mau', 'kalian', 'pake']),

  // 26.7 - 30.5s: Banyak campaign
  makePage(26.7, 28.6, ['Disini', 'ada', 'banyak', 'banget']),
  makePage(28.6, 30.5, ['campaign', 'clipping', 'buat', 'kalian']),

  // 30.5 - 34.8s: Bayaran beda-beda
  makePage(30.5, 32.6, ['Bebas', 'pilih', 'campaign', 'mana', 'aja']),
  makePage(32.6, 34.8, ['bayarannya', 'beda-beda']),

  // 34.8 - 39.5s: Contoh Emina
  makePage(34.8, 37.0, ['Contohnya', 'campaign', 'Emina']),
  makePage(37.0, 39.5, ['Rp4.000', 'per', '1.000', 'views']),

  // 39.5 - 44.2s: 1 juta views = 4 juta
  makePage(39.5, 41.8, ['Dapet', '1', 'juta', 'views', 'aja']),
  makePage(41.8, 44.2, ['dibayar', 'Rp4', 'juta']),

  // 44.2 - 47.5s: Setara UMR
  makePage(44.2, 45.9, ['Itu', 'hampir', 'setara']),
  makePage(45.9, 47.5, ['sama', 'UMR', 'Jakarta']),

  // 47.5 - 50.7s: Ngerjain campaign
  makePage(47.5, 49.1, ['Buat', 'ngerjain', 'campaignnya']),
  makePage(49.1, 50.7, ['tinggal', 'pilih', 'aja']),

  // 50.7 - 52.7s: Campaign yang ini
  makePage(50.7, 52.7, ['Misalnya', 'yang', 'ini']),

  // 52.7 - 54.4s: Join campaign
  makePage(52.7, 54.4, ['Tinggal', 'pilih', 'Join', 'Campaign']),

  // 54.4 - 58.4s: Baca brief, edit, posting
  makePage(54.4, 56.4, ['Tinggal', 'baca', 'briefnya']),
  makePage(56.4, 58.4, ['edit', 'video', 'dan', 'posting']),

  // 58.4 - 61.4s: Menu dompet
  makePage(58.4, 60.0, ['Kalau', 'mau', 'cairin', 'uangnya']),
  makePage(60.0, 61.4, ['pilih', 'menu', 'Dompet']),

  // 61.4 - 65.4s: Withdraw
  makePage(61.4, 63.4, ['Klik', 'tombol', 'Withdraw']),
  makePage(63.4, 65.4, ['pilih', 'rekening', 'kalian']),

  // 65.4 - 71.4s: Cair ke rekening
  makePage(65.4, 68.0, ['Bisa', 'DANA,', 'GoPay,', 'BCA']),
  makePage(68.0, 71.4, ['langsung', 'masuk', 'ke', 'rekening']),

  // 71.4 - 73.4s: Segampang itu
  makePage(71.4, 73.4, ['Jadi', 'bener-bener', 'segampang', 'itu']),

  // 73.4 - 76.4s: Komen BELAJAR
  makePage(73.4, 74.9, ['Mau', 'belajar', 'bareng?']),
  makePage(74.9, 76.4, ['Komen', 'aja', 'BELAJAR']),

  // 76.4 - 80.4s: Link gratis
  makePage(76.4, 78.4, ['Gue', 'kirimin', 'linknya', 'gratis']),
  makePage(78.4, 80.4, ['join', 'komunitasnya']),

  // 80.4 - 83.4s: Belajar bareng member
  makePage(80.4, 83.4, ['Belajar', 'bareng', 'member', 'lain']),

  // 83.4 - 85.4s: Follow
  makePage(83.4, 85.4, ['Jangan', 'lupa', 'follow!']),
];
