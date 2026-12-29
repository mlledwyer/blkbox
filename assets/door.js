// Client sign-in: an email, then the six-digit code sent to it.
// PREVIEW: nothing is sent and nobody is signed in. The real version needs its own private service, like the one behind the contact questions.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var mail = $('mail'), code = $('code'), inside = $('in');
  function say(form, t) { form.querySelector('.err').textContent = t; }
  function show(which) { [mail, code, inside].forEach(function (x) { x.hidden = x !== which; }); }
  function start() { show(mail); $('step').textContent = 'Client sign in'; $('email').focus(); }

  mail.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('email').value.trim();
    if (!/^\S+@\S+\.\S+$/.test(v)) return say(mail, 'That email doesn’t look quite right.');
    $('sent').textContent = 'This is a preview, so no code was sent. Type any six numbers to see what happens next.';
    $('digits').value = ''; say(code, ''); show(code); $('step').textContent = 'Preview only'; $('digits').focus();
  });
  code.addEventListener('submit', function (e) {
    e.preventDefault();
    if ($('digits').value.replace(/\D/g, '').length !== 6) return say(code, 'It should be six numbers.');
    show(inside); inside.querySelector('h2').focus();
  });
  $('email').addEventListener('input', function () { say(mail, ''); });
  $('digits').addEventListener('input', function () { say(code, ''); });
  $('other').addEventListener('click', start);
  $('again').addEventListener('click', start);
})();
