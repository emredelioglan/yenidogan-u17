// Senaryodan dikey video üretir: node shorts/uret.js shorts/senaryolar/x.json [--ses model.onnx] [--kareler]
const fs = require('fs'), path = require('path'), { spawn, execFileSync } = require('child_process');
const { chromium } = require('playwright');
const arg = process.argv.slice(2), dosya = arg.find(a => a.endsWith('.json'));
const model = arg.includes('--ses') ? arg[arg.indexOf('--ses') + 1] : null, FPS = 30;
if (!dosya) { console.error('Kullanım: node shorts/uret.js senaryo.json [--ses model.onnx] [--kareler]'); process.exit(1); }
(async () => {
  const s = JSON.parse(fs.readFileSync(dosya, 'utf8')), cikti = path.join(__dirname, 'cikti', s.ad);
  fs.mkdirSync(cikti, { recursive: true });
  if (model) s.sahneler.forEach((q, i) => {
    q.wav = path.join(cikti, `ses-${i}.wav`);
    execFileSync('python3', ['-m', 'piper', '-m', model, '-f', q.wav], { input: q.ses });
    const sn = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', q.wav]);
    q.sure = Math.max(q.sure, sn + 0.35);
  });
  s.sahneler.forEach(q => { q.sure = Math.round(q.sure * FPS) / FPS; });
  const tarayici = await chromium.launch(), sayfa = await tarayici.newPage();
  sayfa.on('pageerror', e => { console.error(e); process.exit(1); });
  await sayfa.goto('file://' + path.join(__dirname, 'sahne.html'));
  const toplam = await sayfa.evaluate(q => kur(q), s.sahneler);
  let bas = 0; for (const q of s.sahneler) { q.bas = bas; bas += q.sure; }
  const al = async t => Buffer.from((await sayfa.evaluate(t => kare(t), t)).split(',')[1], 'base64');
  if (arg.includes('--kareler')) {
    let n = 0; for (const q of s.sahneler) for (const o of [.3, .75]) fs.writeFileSync(path.join(cikti, `kare-${String(n++).padStart(2, '0')}.jpg`), await al(q.bas + q.sure * o));
    fs.writeFileSync(path.join(cikti, 'kapak.jpg'), await al(0));
    await tarayici.close(); return console.log('Kareler:', cikti);
  }
  const plan = path.join(cikti, 'plan.json'), wav = path.join(cikti, 'ses.wav'), mp4 = path.join(cikti, s.ad + '.mp4');
  fs.writeFileSync(plan, JSON.stringify({ toplam, sahneler: s.sahneler }));
  execFileSync('python3', [path.join(__dirname, 'ses.py'), plan, wav], { stdio: 'inherit' });
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', FPS, '-i', '-', '-i', wav, '-af', 'loudnorm=I=-14:TP=-1.5',
    '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-c:a', 'aac', '-ar', '48000', '-b:a', '192k', '-movflags', '+faststart', '-shortest', mp4], { stdio: ['pipe', 'inherit', 'inherit'] });
  const bitti = new Promise((ok, hata) => ff.on('close', k => k ? hata(new Error('ffmpeg ' + k)) : ok()));
  for (let i = 0; i < Math.round(toplam * FPS); i++) if (!ff.stdin.write(await al(i / FPS))) await new Promise(r => ff.stdin.once('drain', r));
  ff.stdin.end(); await bitti; await tarayici.close();
  console.log(`${mp4} (${toplam.toFixed(1)} sn)`);
})().catch(e => { console.error(e.message); process.exit(1); });
