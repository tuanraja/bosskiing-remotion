# Bosskiing x Konten.com — @ayahitoo_ Style Remotion Project

Proyek Remotion 9:16 (1080×1920, 30fps, 85.47 detik / 2564 frame) dengan gaya **Hybrid Talking Head + Clean Tech SaaS UI Motion Graphics** ala `@ayahitoo_`.

## Cara Render
1. Salin file video talking-head Anda (`49351.mp4`) ke dalam folder:
   `public/assets/49351.mp4`
   *(Catatan: 5 screen recording `49353.mp4`–`49357.mp4`, screenshot `49349.png`, dan 6 efek suara di `public/sfx/` sudah tersedia di dalam ZIP ini.)*
2. Install dependensi:
   ```bash
   npm install --no-audit --no-fund --allow-remote=all
   ```
3. Preview atau render MP4:
   ```bash
   npx remotion studio
   # atau render langsung:
   npx remotion render BosskiingAyahitooStyle out/bosskiing-kontencom.mp4 --concurrency=2
   ```
