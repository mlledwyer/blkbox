// The one place that switches things on. Both values are public and safe to share: secrets only ever live in Cloudflare.
// While `turnstile` is empty, the contact questions and client sign-in are a preview: nothing is sent and nobody can sign in.
window.BLKBOX = {
  api: 'https://api.blkboxlab.com',
  turnstile: ''
};
