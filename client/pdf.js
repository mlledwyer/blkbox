/* Draws an agreement as a branded PDF, right here in the browser, so it looks the same for everyone.
   The PDF tools and fonts load only when someone asks for one. */
const pdfTools = (() => {
  const at = '../assets/pdf/';
  let loading = null;
  const script = (f) => new Promise((ok, no) => { const s = el('script', { src: at + f }); s.onload = ok; s.onerror = no; document.head.append(s); });
  const font = async (f) => { const r = await fetch(at + f); if (!r.ok) throw new Error(f); return r.arrayBuffer(); };
  return () => loading || (loading = Promise.all([font('text.ttf'), font('strong.ttf'), font('head.ttf'), script('pdf-lib.min.js'), script('fontkit.umd.min.js')]).catch((e) => { loading = null; throw e; }));
})();

const LOGO = [
  ['M35.8 127V22.7H85.2Q93.3 22.7 99.6 25.7Q105.8 28.7 109.4 34.3Q113 39.9 113 48Q113 54.9 110.9 59.7Q108.8 64.5 105.2 67.6Q101.6 70.7 97.1 72.6V73.2Q102 74.7 106.1 77.5Q110.1 80.3 112.5 85.2Q114.9 90.1 114.9 97.9Q114.9 106.7 111 113.3Q107 119.8 100 123.4Q93.1 127 84.3 127ZM65.1 102.7H78.6Q81.5 102.7 83.4 100.3Q85.2 97.9 85.2 93Q85.2 90.8 84.3 88.9Q83.5 87 82 85.9Q80.5 84.9 78.6 84.9H65.1ZM65.1 63.3H77.2Q79.2 63.3 80.7 62.2Q82.2 61.1 83 58.9Q83.8 56.8 83.8 53.6Q83.8 50.3 81.9 47.9Q80 45.6 77.2 45.6H65.1ZM126.9 127V22.7H156.6V102.1H194.8V127ZM205.5 127V22.7H235.2V65.6L257.7 22.7H290.8L265.9 67.6L291.5 127H258L245.5 91.8L235.2 103.2V127ZM300.5 127V22.7H349.9Q358 22.7 364.2 25.7Q370.5 28.7 374.1 34.3Q377.7 39.9 377.7 48Q377.7 54.9 375.6 59.7Q373.4 64.5 369.8 67.6Q366.3 70.7 361.8 72.6V73.2Q366.7 74.7 370.7 77.5Q374.8 80.3 377.2 85.2Q379.6 90.1 379.6 97.9Q379.6 106.7 375.6 113.3Q371.6 119.8 364.7 123.4Q357.8 127 349 127ZM329.8 102.7H343.3Q346.2 102.7 348 100.3Q349.8 97.9 349.8 93Q349.8 90.8 349 88.9Q348.2 87 346.7 85.9Q345.2 84.9 343.3 84.9H329.8ZM329.8 63.3H341.9Q343.9 63.3 345.4 62.2Q346.8 61.1 347.6 58.9Q348.4 56.8 348.4 53.6Q348.4 50.3 346.5 47.9Q344.7 45.6 341.9 45.6H329.8ZM432.9 128.8Q418.5 128.8 408.7 123.2Q399 117.5 394 105.5Q389 93.6 389 74.8Q389 56.1 394 44.1Q399 32.2 408.7 26.5Q418.5 20.9 432.9 20.9Q447.4 20.9 457.2 26.5Q467 32.2 471.9 44.1Q476.9 56.1 476.9 74.8Q476.9 93.6 471.9 105.5Q467 117.5 457.2 123.2Q447.4 128.8 432.9 128.8ZM432.9 104.6Q436.9 104.6 439.5 103.1Q442.1 101.6 443.7 98.9Q445.2 96.1 445.9 92.3Q446.6 88.4 446.6 83.7V66Q446.6 61.3 445.9 57.5Q445.2 53.7 443.7 50.9Q442.1 48.1 439.5 46.6Q436.9 45.1 432.9 45.1Q429 45.1 426.3 46.6Q423.7 48.1 422.2 50.9Q420.7 53.7 420 57.5Q419.3 61.3 419.3 66V83.7Q419.3 88.4 420 92.3Q420.7 96.1 422.2 98.9Q423.7 101.6 426.3 103.1Q429 104.6 432.9 104.6ZM482.5 127 508.9 71.9 485.4 22.7H518.6L529 50.1H529.6L540.2 22.7H571.4L547.9 72L574.1 127H540.8L527.7 93.9H527.1L513.9 127Z', false],
  ['M637.1 127V22.7H666.9V102.1H705V127ZM708.5 127 735.1 22.7H774L800.7 127H769.3L766.4 111.9H741.7L738.9 127ZM746.2 88.7H762.1L758.3 67.7Q758 66.2 757.5 63.8Q757.1 61.4 756.7 58.6Q756.2 55.7 755.7 52.9Q755.2 50.1 754.8 47.9H753.5Q753.1 50.7 752.5 54.3Q751.9 57.8 751.3 61.3Q750.7 64.8 750 67.7ZM810 127V22.7H859.4Q867.5 22.7 873.7 25.7Q880 28.7 883.6 34.3Q887.2 39.9 887.2 48Q887.2 54.9 885.1 59.7Q882.9 64.5 879.3 67.6Q875.8 70.7 871.3 72.6V73.2Q876.2 74.7 880.2 77.5Q884.3 80.3 886.7 85.2Q889.1 90.1 889.1 97.9Q889.1 106.7 885.1 113.3Q881.1 119.8 874.2 123.4Q867.3 127 858.5 127ZM839.3 102.7H852.8Q855.7 102.7 857.5 100.3Q859.4 97.9 859.4 93Q859.4 90.8 858.5 88.9Q857.7 87 856.2 85.9Q854.7 84.9 852.8 84.9H839.3ZM839.3 63.3H851.4Q853.4 63.3 854.9 62.2Q856.4 61.1 857.1 58.9Q857.9 56.8 857.9 53.6Q857.9 50.3 856 47.9Q854.2 45.6 851.4 45.6H839.3Z', true]
];

async function agreementPdf(a, client, project) {
  const files = await pdfTools();
  const { PDFDocument, rgb, setCharacterSpacing } = PDFLib;
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const [sans, bold, head] = await Promise.all(files.slice(0, 3).map((f) => doc.embedFont(f, { subset: true })));
  const known = new Set(sans.getCharacterSet());
  if ([...(a.body + a.title + client + project + a.from_name + (a.signed_name || ''))].some((c) => c !== '\n' && !known.has(c.codePointAt(0)))) throw new Error('letters');

  const INK = rgb(11 / 255, 11 / 255, 11 / 255), ORANGE = rgb(1, 128 / 255, 0), CREAM = rgb(241 / 255, 232 / 255, 212 / 255), W = 612, H = 792, L = 54, R = W - 54, COL = 200, FLOOR = 66;
  const name = a.title + ', ' + client;
  doc.setTitle(name); doc.setAuthor(a.company); doc.setSubject(project); doc.setLanguage('en-US');

  let page, y;
  const wide = (t, f, size, track = 0) => f.widthOfTextAtSize(t, size) + track * [...t].length;
  const put = (t, x, yy, f, size, track = 0, color = INK) => {
    page.pushOperators(setCharacterSpacing(track));
    page.drawText(t, { x, y: yy, font: f, size, color });
  };
  const rule = (yy, x = L, thick = 2) => page.drawRectangle({ x, y: yy, width: R - x, height: thick, color: INK });
  /* A box with thick sides, the way the site draws them. y is the top edge. */
  const box = (x, top, w, h, fill) => page.drawRectangle({ x: x + 1.5, y: top - h + 1.5, width: w - 3, height: h - 3, borderColor: INK, borderWidth: 3, color: fill });
  const wrap = (text, f, size, max, track = 0) => {
    const out = [];
    text.split('\n').forEach((para) => {
      let line = '';
      para.split(/\s+/).filter(Boolean).forEach((word) => {
        const next = line ? line + ' ' + word : word;
        if (wide(next, f, size, track) <= max) { line = next; return; }
        if (line) { out.push(line); line = ''; }
        /* A word longer than the line, like a web address, gets broken */
        while (wide(word, f, size, track) > max) { let n = word.length - 1; while (n > 1 && wide(word.slice(0, n), f, size, track) > max) n--; out.push(word.slice(0, n)); word = word.slice(n); }
        line = word;
      });
      out.push(line);
    });
    return out;
  };
  /* The logo, drawn from the same shapes as the site's. y is its bottom edge. */
  const mark = (x, yy, size) => {
    const k = size / 150, lean = Math.tan(11 * Math.PI / 180);
    const { pushGraphicsState, popGraphicsState, concatTransformationMatrix } = PDFLib;
    page.pushOperators(pushGraphicsState(), concatTransformationMatrix(k, 0, k * lean, k, x, yy));
    const shape = (d, color) => page.drawSvgPath(d, { x: 0, y: 150, color, borderWidth: 0 });
    shape('M-4 -4H924.2V154H-4Z', INK); shape('M605.3 4H916.2V146H605.3Z', ORANGE);
    LOGO.forEach(([d, dark]) => shape(d, dark ? INK : CREAM));
    page.pushOperators(popGraphicsState());
  };
  const add = () => { page = doc.addPage([W, H]); y = H - 48; };

  /* First page: logo, title, and what this is at a glance */
  add();
  mark(L, y - 24, 30);
  const status = a.signed_name ? 'Signed ' + day(a.signed_at) : 'Ready to sign';
  put(status, R - wide(status, bold, 10.5), y - 13, bold, 10.5);
  y -= 62;
  wrap(a.title.toUpperCase(), head, 58, R - L).forEach((t) => { put(t, L - 1, y - 40, head, 58); y -= 50; });
  y -= 16;
  const half = (R - L - 6) / 2, cells = [['Client', client], ['Project', project]].map(([k, v]) => [k, wrap(v, bold, 15, half - 36, -0.4)]);
  const tall = 46 + Math.max(...cells.map((c) => c[1].length)) * 18;
  cells.forEach(([k, lines], i) => {
    const x = L + i * (half + 6);
    box(x, y, half, tall);
    put(k, x + 18, y - 23, sans, 9.5);
    lines.forEach((t, n) => put(t, x + 18, y - 43 - n * 18, bold, 15, -0.4));
  });
  y -= tall + 24;

  /* Measured first, so the last section can stay with them */
  const who = [['For ' + client, a.signed_name, a.signed_at], ['For ' + a.company, a.from_name, a.from_at]].map(([k, n, t]) => ({ k: wrap(k, sans, 9.5, half - 36), n: wrap(n || 'Not signed yet', n ? bold : sans, n ? 21 : 13, half - 36, n ? -0.8 : 0), done: !!n, t: n ? 'Signed online, ' + day(t) : '' }));
  const sh = 54 + Math.max(...who.map((w) => w.k.length * 12 + w.n.length * 23));
  const record = a.signed_name ? [`${a.signed_name} signed as ${a.signed_email} and agreed to this statement: “${a.consent}”`, 'Fingerprint of these words: ' + a.hash] : ['Fingerprint of these words: ' + a.hash];
  const small = record.map((t) => ({ f: sans, lines: wrap(t, sans, 8, R - L) })), rh = small.reduce((n, l) => n + l.lines.length * 11 + 5, 0), signRoom = sh + rh + 14;

  /* The words: headings on the left, what they mean on the right, like the site */
  const SIZE = 10.5, LEAD = 15, room = R - COL;
  const parts = a.body.split(/\n{2,}/).reduce((all, chunk) => {
    const m = /^# (.*)\n?([\s\S]*)$/.exec(chunk);
    if (m) all.push({ head: m[1], text: m[2] ? [m[2]] : [] });
    else if (all.length) all[all.length - 1].text.push(chunk); else all.push({ head: '', text: [chunk] });
    return all;
  }, []);
  parts.forEach((s, n) => {
    const lead = !s.head, x = lead ? L : COL, size = lead ? 13.5 : SIZE, step = lead ? 20 : LEAD;
    const title = s.head ? wrap(s.head.toUpperCase(), head, 17, COL - L - 18) : [];
    const lines = s.text.flatMap((t, i) => (i ? [null] : []).concat(wrap(t, sans, size, lead ? R - L : room)));
    const need = Math.max(title.length * 16, lines.reduce((sum, t) => sum + (t === null ? 7 : step), 0)) + 24;
    /* Keep a section whole when it fits on a page, and never leave the signatures alone on one */
    const tail = n === parts.length - 1 ? signRoom : 0;
    if (y - need - tail < FLOOR && need + tail < H - 54 - FLOOR) add();
    if (!lead) { rule(y); y -= 20; }
    const top = y;
    title.forEach((t, i) => put(t, L, top - 2 - i * 16, head, 17));
    lines.forEach((t) => {
      if (t === null) { y -= 7; return; }
      if (y < FLOOR) { add(); y -= 12; }
      put(t, x, y - (lead ? 4 : 0), sans, size); y -= step;
    });
    if (page && y > top - title.length * 16 && lines.length) y = Math.min(y, top - title.length * 16);
    y -= lead ? 14 : 4;
  });

  /* Signatures stay together, never split from each other */
  if (y - signRoom < FLOOR) add(); else y -= 4;
  who.forEach((w, i) => {
    const x = L + i * (half + 6);
    box(x, y, half, sh, w.done ? ORANGE : undefined);
    let yy = y - 24;
    w.k.forEach((t) => { put(t, x + 18, yy, sans, 9.5); yy -= 12; });
    yy -= 14;
    w.n.forEach((t) => { put(t, x + 18, yy, w.done ? bold : sans, w.done ? 21 : 13, w.done ? -0.8 : 0); yy -= 23; });
    if (w.t) put(w.t, x + 18, y - sh + 17, sans, 9.5);
  });
  y -= sh + 16;
  small.forEach(({ f, lines }) => { lines.forEach((t) => { put(t, L, y, f, 8); y -= 11; }); y -= 5; });

  /* Every page says whose it is and where you are in it */
  const pages = doc.getPages();
  pages.forEach((p, i) => {
    page = p;
    rule(54, L, 3);
    const count = `Page ${i + 1} of ${pages.length}`;
    let left = name;
    while (wide(left, sans, 8.5) > R - L - 190) left = left.slice(0, -2).trimEnd() + '…';
    if (i) mark(L, 32, 14);
    put(left, i ? L + 102 : L, 36, sans, 8.5);
    put(count, R - wide(count, sans, 8.5), 36, sans, 8.5);
  });
  return doc.save();
}
