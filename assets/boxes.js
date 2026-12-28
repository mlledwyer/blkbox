// The nine boxes: mouse-over peeks, click or tap keeps a box open.
(function () {
  var cells = [].slice.call(document.querySelectorAll('.cell'));
  var $ = function (id) { return document.getElementById(id); };
  var all = $('all'), count = $('count'), nowT = $('now-t'), nowD = $('now-d'), live = $('live');
  var pinned = new Set(), seen = new Set(), hover = -1, last = -1;
  var idle = [nowT.textContent, nowD.textContent];

  function draw(wave) {
    cells.forEach(function (c, i) {
      var up = pinned.has(i) || hover === i;
      c.classList.toggle('up', up);
      c.querySelector('.back').inert = !up;
      c.querySelector('.key').setAttribute('aria-expanded', pinned.has(i));
      c.querySelector('.flip').style.transitionDelay = wave ? ((i % 3) + Math.floor(i / 3)) * 70 + 'ms' : '';
    });
    var d = last < 0 ? null : cells[last].dataset;
    nowT.textContent = d ? d.title : idle[0];
    nowD.textContent = d ? d.detail : idle[1];
    count.textContent = seen.size === 9 ? 'You opened everything. Your turn.' : seen.size ? seen.size + ' of 9 opened' : 'Open a box';
    all.textContent = pinned.size === 9 ? 'Close all' : 'Open all';
  }

  cells.forEach(function (c, i) {
    c.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'mouse') return;
      hover = i; seen.add(i); draw();
    });
    c.addEventListener('pointerleave', function () {
      if (hover === i) { hover = -1; draw(); }
    });
    c.addEventListener('click', function (e) {
      if (e.target.closest('a')) return;
      if (pinned.has(i)) {
        pinned.delete(i); hover = -1;
        if (last === i) last = -1;
        live.textContent = 'Closed.';
      } else {
        pinned.add(i); seen.add(i); last = i;
        live.textContent = c.dataset.title + ' ' + c.dataset.detail;
      }
      draw();
    });
  });

  all.addEventListener('click', function () {
    if (pinned.size === 9) { pinned.clear(); last = -1; }
    else { cells.forEach(function (_, i) { pinned.add(i); seen.add(i); }); last = 4; }
    hover = -1;
    draw(true);
  });

  // PREVIEW: the form is not connected to email yet.
  $('form').addEventListener('submit', function (e) {
    e.preventDefault();
    $('note').textContent = "That looks right, but nothing was sent. The form isn't connected yet.";
    $('note').scrollIntoView({ block: 'center' });
  });
})();
