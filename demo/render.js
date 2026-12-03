// Renders racknap-easy-demo.html to a 60 fps MP4 with the click sound track.
// usage: node render.js [out.mp4] [--frames=a,b,c --shots=dir]  (frames mode writes PNG stills)
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2);
const opt = Object.fromEntries(args.filter(a => a.startsWith('--')).map(a => a.slice(2).split('=')));
const out = path.resolve(args.find(a => !a.startsWith('--')) || path.join(__dirname, 'out', 'racknap-easy-demo.mp4'));
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('page error:', e.message));
  await page.goto('file://' + path.join(__dirname, 'racknap-easy-demo.html') + '?render');
  await page.evaluate(() => window.__ready);
  const { FPS, DURATION } = await page.evaluate(() => ({ FPS: __demo.FPS, DURATION: __demo.DURATION }));
  const total = Math.round(FPS * DURATION);
  if (opt.frames) {
    const want = new Set(opt.frames.split(',').map(Number)); const dir = opt.shots || '.';
    fs.mkdirSync(dir, { recursive: true });
    for (let i = 0; i <= Math.max(...want); i++) {
      await page.evaluate(i => __demo.frame(i), i);
      if (want.has(i)) await page.screenshot({ path: path.join(dir, `f${String(i).padStart(4, '0')}.png`) });
    }
    await browser.close(); return;
  }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const wav = out.replace(/\.mp4$/, '') + '.clicks.wav';
  const pcm = Buffer.from(await page.evaluate(() => __demo.audio()), 'base64');
  const SR = await page.evaluate(() => __demo.SR);
  const hdr = Buffer.alloc(44);
  hdr.write('RIFF', 0); hdr.writeUInt32LE(36 + pcm.length, 4); hdr.write('WAVE', 8); hdr.write('fmt ', 12);
  hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(1, 22); hdr.writeUInt32LE(SR, 24);
  hdr.writeUInt32LE(SR * 2, 28); hdr.writeUInt16LE(2, 32); hdr.writeUInt16LE(16, 34); hdr.write('data', 36); hdr.writeUInt32LE(pcm.length, 40);
  fs.writeFileSync(wav, Buffer.concat([hdr, pcm]));
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-i', wav, '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', String(FPS),
    '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < total; i++) {
    await page.evaluate(i => __demo.frame(i), i);
    const buf = await page.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 60 === 0) process.stdout.write(`frame ${i}/${total}\r`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  fs.unlinkSync(wav);
  await browser.close();
  console.log('\nwrote', out);
})();
