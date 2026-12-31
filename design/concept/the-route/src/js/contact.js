// Contact form: builds the message and opens it in the visitor's email app or WhatsApp. Nothing is sent to a server.
(() => {
  const f = document.querySelector('#write'), MAIL = 'ali.hasyimi@outlook.com', WA = '6281210701590', out = f.querySelector('#res'), err = f.querySelector('#err'), name = f.elements.name;
  const topic = () => f.querySelector('[name=topic]:checked').closest('label').textContent.trim().toLowerCase();
  f.addEventListener('submit', e => {
    e.preventDefault(); out.textContent = err.textContent = '';
    const n = name.value.trim(), more = f.elements.more.value.trim();
    if (!n) { name.setAttribute('aria-invalid', 'true'); name.focus(); err.textContent = 'Write your name first.'; return }
    const body = `Hello Ali,\n\nI'm ${n}. I'd like to talk about ${topic()}.` + (more ? `\n\n${more}` : '');
    if (e.submitter?.value === 'wa') { window.open(`https://wa.me/${WA}?text=${encodeURIComponent(body)}`, '_blank', 'noopener'); out.textContent = 'WhatsApp should be open in a new tab with the message.' }
    else { location.href = `mailto:${MAIL}?subject=${encodeURIComponent('Message from your website')}&body=${encodeURIComponent(body)}`; out.textContent = `Your email app should be open with the message. If it isn't, write to ${MAIL}.` }
  });
  name.addEventListener('input', () => { if (name.value.trim()) { name.removeAttribute('aria-invalid'); err.textContent = '' } });
})();
