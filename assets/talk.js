// The contact conversation: five questions, one at a time, then a look-over before it's sent.
// Until data-endpoint and data-sitekey are filled in on #talk (index.html), this is a preview: nothing is sent, and it says so.
(function () {
  var box = document.getElementById('talk');
  if (!box) return;
  var KEY = box.dataset.sitekey || '', ENDPOINT = KEY ? box.dataset.endpoint || '' : '';

  var KINDS = [
    { pick: 'A product launch', re: /launch|product|release|drop/i, say: 'Love a launch.', ask: 'What is it, and who needs to want it?' },
    { pick: 'An event', re: /event|activation|party|festival|booth|show/i, say: 'We’ll bring the boxes.', ask: 'What happens there, and who’s in the room?' },
    { pick: 'Content', re: /content|video|photo|social|film/i, say: 'Good. Something worth watching.', ask: 'What do you want people to see, and where do they see it?' },
    { pick: 'A partnership', re: /partner|sponsor|collab|athlete|creator/i, say: 'The right company makes you louder.', ask: 'Who do you want to be standing next to, and why?' },
    { pick: 'The whole brand', re: /brand|identity|strategy|rebrand/i, say: 'Big one. We’re in.', ask: 'What do people think of you now, and what should they think?' },
    { pick: 'Not sure yet', re: /$^/, say: 'That’s fine. Figuring it out is on the list of things we do.', ask: 'What’s the itch? Tell us what got you here.' }
  ];
  var PLACES = ['On the ground', 'In stores', 'Social', 'Video', 'With athletes or creators', 'In the press', 'Not sure'];
  var DATED = 'There’s a date';
  var WHEN = { 'Yesterday': 'We’ve heard that one before. Okay.', 'In the next month': 'Tight. Good to know up front.', 'In the next few months': 'That’s room to do it right.' };
  WHEN[DATED] = ''; WHEN['Still dreaming'] = 'Best time to talk.';

  function fresh() { return { a: [], long: false, stage: 'ask', draft: '', multi: [], dated: false }; }
  var s = Object.assign(fresh(), { name: '', email: '', company: '', busy: false });
  var token = '', widget = null, loading = null;

  function el(tag, props) {
    var e = document.createElement(tag), kids = [].slice.call(arguments, 2);
    Object.keys(props || {}).forEach(function (k) {
      if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), props[k]);
      else if (k === 'text') e.textContent = props[k];
      else e.setAttribute(k, props[k]);
    });
    kids.forEach(function (c) { if (c) e.append(c); });
    return e;
  }
  function kind() {
    var t = s.a[0] || '';
    return KINDS.find(function (k) { return k.pick === t; }) || KINDS.find(function (k) { return k.re.test(t); }) || KINDS[5];
  }
  function go(next) { Object.assign(s, next); render(true); }

  function answer(v) {
    if (!s.long && s.a.length === 4 && v === DATED && !s.dated) return go({ dated: true, draft: '' });
    var a = s.a.concat(s.dated ? 'There’s a date: ' + v : v);
    go({ a: a, draft: '', multi: [], dated: false, stage: a.length >= (s.long ? 1 : 5) ? 'contact' : 'ask' });
  }
  function back() {
    var n = s.a.length, last = s.a[n - 1];
    if (s.stage === 'review') return go({ stage: 'contact' });
    if (s.dated) return go({ dated: false, draft: '' });
    if (!n) return go(fresh());
    go({ a: s.a.slice(0, -1), stage: 'ask', draft: s.long || n === 2 || n === 4 ? last : '', multi: n === 3 ? last.split(', ') : [] });
  }
  function summary() {
    return (s.long ? ['The plan'] : ['Making noise about', kind().ask, 'Where it shows up', 'Proof it worked', 'Goes live']).map(function (k, i) { return [k, s.a[i] || 'Skipped']; });
  }

  // Cloudflare Turnstile: a spam check that stays out of sight unless it needs a click.
  function load() {
    return loading || (loading = new Promise(function (ok, no) {
      var t = document.createElement('script');
      t.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      t.onload = ok;
      t.onerror = function () { loading = null; t.remove(); no(new Error('blocked')); };
      document.head.append(t);
    }));
  }
  function guard(spot, err) {
    load().then(function () {
      if (!spot.isConnected) return;
      widget = window.turnstile.render(spot, {
        sitekey: KEY, theme: 'light', appearance: 'interaction-only',
        callback: function (t) { token = t; if (s.busy === 'wait') { s.busy = false; send(); } },
        'expired-callback': function () { token = ''; },
        'error-callback': function () { token = ''; }
      });
    }).catch(function () { err.textContent = 'The spam check didn’t load. If you use an ad blocker, please allow this page and reload it.'; });
  }
  function send() {
    if (s.busy === true) return;
    if (!ENDPOINT) return go({ stage: 'sent' });
    var btn = box.querySelector('.go'), err = box.querySelector('.err'), prev = box.querySelector('.prev');
    function settle(text) { s.busy = false; btn.textContent = 'Send it'; prev.hidden = false; err.textContent = text; }
    err.textContent = ''; btn.textContent = 'Sending'; prev.hidden = true;
    if (!token) {
      if (s.busy === 'wait') return;
      s.busy = 'wait';
      setTimeout(function () { if (s.busy === 'wait') settle('The spam check is taking a while. If you see a box to tick, tick it, then try again.'); }, 12000);
      return;
    }
    s.busy = true;
    var mine = token; token = '';
    fetch(ENDPOINT, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: s.name.trim(), email: s.email.trim(), company: s.company.trim(), answers: summary(), token: mine })
    }).then(function (r) {
      if (!r.ok) throw new Error(String(r.status));
      s.busy = false; go({ stage: 'sent' });
    }).catch(function (e) {
      settle('That didn’t go through. Your answers are still here, so please try again. (' + (/^\d+$/.test(e.message) ? e.message : 'no connection') + ')');
      try { window.turnstile.reset(widget); } catch (x) { /* nothing to reset */ }
    });
  }

  // What the current step says: their last answer, our reply, the next question.
  function script() {
    var n = s.a.length, k = kind();
    if (s.stage === 'review') return { q: 'Look it over.', say: 'This is what we’ll get.' };
    if (s.stage === 'sent') return ENDPOINT
      ? { q: 'Got it, ' + s.name.trim() + '.', say: 'We’ll write back to ' + s.email.trim() + '. A copy of what you sent is on its way there now.' }
      : { q: 'That’s the whole thing.', say: 'This is a preview, so nothing was sent. On the finished site, it says “Got it, ' + s.name.trim() + '” here, and a copy lands in their inbox.' };
    if (s.stage === 'contact') return { you: s.long ? '' : s.a[4], say: s.long ? 'That’s plenty to start with.' : WHEN[s.a[4]] || 'Got it. It’s on the wall.', q: 'Who are we talking to?' };
    if (s.long) return { q: 'Go for it.', say: 'Long, short, messy, all fine.' };
    if (s.dated) return { you: DATED, say: 'Even better.', q: 'When is it?' };
    return [
      { say: 'Five quick questions. No pitch deck required.', q: 'What are we making noise about?' },
      { you: s.a[0], say: k.say, q: k.ask },
      { you: s.a[1], say: 'Good. We can work with that.', q: 'Where does it need to show up?', hint: 'Pick as many as you like.' },
      { you: s.a[2], say: s.a[2] === 'Not sure' ? 'We’ll work that out together.' : 'Got it.', q: 'When it’s over, what’s the proof it worked?' },
      { you: s.a[3], say: s.a[3] ? 'That’s what we’ll aim at.' : 'No problem. We’ll find it together.', q: 'When does it go live?' }
    ][n];
  }

  function render(moved) {
    var n = s.a.length, asking = s.stage === 'ask', t = script(), many = asking && !s.long && n === 2;
    var writing = asking && (s.long || n === 1 || n === 3);
    var picks = !asking || s.long || s.dated ? [] : n === 0 ? KINDS.map(function (k) { return k.pick; }) : n === 2 ? PLACES : n === 4 ? Object.keys(WHEN) : [];
    var done = asking ? n : 5;
    var where = s.stage === 'sent' ? (ENDPOINT ? 'Sent' : 'Preview only') : s.stage === 'review' ? 'Look it over' : s.stage === 'contact' ? 'Almost done' : s.long ? 'Your way' : 'Question ' + (n + 1) + ' of 5';

    var bar = el('div', { class: 'tbar' }, el('span', { text: where }));
    if (!s.long) {
      var dots = el('i', { class: 'steps', 'aria-hidden': 'true' });
      for (var i = 0; i < 5; i++) dots.append(el('b', { class: i < done ? 'on' : i === done ? 'here' : '' }));
      bar.append(dots);
    }
    if (s.stage !== 'sent' && (n || s.long)) bar.append(el('button', { type: 'button', class: 'prev', text: 'Go back', onclick: back }));

    var end = s.stage === 'review' || s.stage === 'sent';
    var q = el('h3', { tabindex: '-1', id: 'talk-q', text: t.q });
    var body = el('div', { class: 'tbody' },
      t.you ? el('p', { class: 'you' }, el('span', { class: 'sr', text: 'You said: ' }), t.you) : null,
      t.say && !end ? el('p', { class: 'say-back', text: t.say }) : null, q,
      t.say && end ? el('p', { class: 'say-back', text: t.say }) : null,
      t.hint ? el('p', { class: 'hint', text: t.hint }) : null);

    function type(k) { return function (e) { s[k] = e.target.value; var o = box.querySelector('.err'); if (o) o.textContent = ''; }; }
    function submit(e) { e.preventDefault(); var v = s.draft.trim(); if (v) answer(v); }

    if (picks.length) {
      var next = el('button', { type: 'button', class: 'btn dark', onclick: function () { answer(s.multi.length ? PLACES.filter(function (x) { return s.multi.includes(x); }).join(', ') : 'Not sure'); } });
      var btns = picks.map(function (label) {
        return el('button', { type: 'button', text: label, onclick: function () {
          if (!many) return answer(label);
          s.multi = s.multi.includes(label) ? s.multi.filter(function (x) { return x !== label; }) : label === 'Not sure' ? [label] : s.multi.filter(function (x) { return x !== 'Not sure'; }).concat(label);
          mark();
        } });
      });
      var mark = function () {
        btns.forEach(function (b) { b.setAttribute('aria-pressed', String(s.multi.includes(b.textContent))); });
        next.textContent = s.multi.length ? 'Next' : 'Not sure, keep going';
      };
      var group = el('div', { class: 'picks', role: 'group', 'aria-labelledby': 'talk-q' });
      btns.forEach(function (b) { group.append(b); });
      body.append(group);
      if (many) { mark(); body.append(next); }
    }
    if (writing) {
      var area = el('textarea', { rows: s.long ? 8 : 4, maxlength: 4000, 'aria-labelledby': 'talk-q', oninput: type('draft') });
      area.value = s.draft;
      body.append(el('form', { onsubmit: submit }, area, el('button', { class: 'btn dark', text: 'Next' })));
    } else if (asking && !many) {
      var one = el('input', { type: 'text', maxlength: 500, 'aria-label': picks.length ? 'Or type your own answer' : 'Your answer', placeholder: picks.length ? 'Or type your own' : '', oninput: type('draft') });
      one.value = s.draft;
      body.append(el('form', { class: 'one', onsubmit: submit }, one, el('button', { class: 'btn dark', text: 'Next' })));
    }
    if (s.stage === 'contact') {
      var err = el('p', { class: 'err', role: 'alert' });
      var field = function (label, k, props) {
        var i = el('input', Object.assign({ maxlength: 200, oninput: type(k) }, props));
        i.value = s[k];
        return el('label', {}, label, i);
      };
      body.append(el('form', { novalidate: '', onsubmit: function (e) {
        e.preventDefault();
        if (!s.name.trim()) err.textContent = 'What should we call you?';
        else if (!/^\S+@\S+\.\S+$/.test(s.email.trim())) err.textContent = 'That email doesn’t look quite right.';
        else go({ stage: 'review' });
      } },
        el('div', { class: 'two' }, field('Your name', 'name', { type: 'text', autocomplete: 'name' }), field('Your email', 'email', { type: 'email', autocomplete: 'email' })),
        field('Company or brand, if there is one', 'company', { type: 'text', autocomplete: 'organization' }),
        err, el('button', { class: 'btn dark', text: 'Look it over' })));
    }
    if (s.stage === 'review') {
      var list = el('dl', {});
      summary().concat([['Write back to', [s.name, s.email, s.company].map(function (x) { return x.trim(); }).filter(Boolean).join(', ')]]).forEach(function (r) {
        list.append(el('div', {}, el('dt', { text: r[0] }), el('dd', { text: r[1] })));
      });
      var oops = el('p', { class: 'err', role: 'alert' }), spot = el('div', {});
      body.append(list, oops, spot, el('button', { type: 'button', class: 'btn go', text: 'Send it', onclick: send }));
      if (ENDPOINT) { token = ''; setTimeout(function () { guard(spot, oops); }); }
    }
    var way = asking && !n && !s.long ? ['I’d rather just write it all out', function () { go(Object.assign(fresh(), { long: true })); }]
      : asking && !s.long && n === 3 ? ['Skip this one', function () { answer(''); }]
      : s.stage === 'sent' ? ['Start another one', function () { go(fresh()); }] : null;
    if (way) body.append(el('button', { type: 'button', class: 'way', text: way[0], onclick: way[1] }));

    box.replaceChildren(bar, body);
    if (moved) {
      q.focus({ preventScroll: true });
      var top = box.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.6) box.scrollIntoView({ block: 'start' });
    }
  }
  render(false);
})();
