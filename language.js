'use strict';
const codes = Object.keys(locales);
const picker = document.getElementById('language');
const course = document.getElementById('course');
function resolveLanguage(value) {
  if (!value) return;
  const tag = value.replaceAll('_','-').toLowerCase();
  const base = tag.split('-')[0];
  if (base === 'zh') return /hant|tw|hk|mo/.test(tag) ? 'zh-TW' : 'zh-CN';
  if (base === 'tl') return 'fil';
  if (base === 'in') return 'id';
  return codes.find(c => c.split('-')[0] === base);
}
function setupLanguages(browserLanguages, setDirection) {
  const initial = [new URLSearchParams(location.search).get('lang'), ...browserLanguages]
    .map(resolveLanguage).find(Boolean) || 'en-US';
  for (const code of codes) {
    picker.add(new Option(locales[code].label, code));
    if (course) course.add(new Option(locales[code].label, code));
  }
  if (course) course.value = initial === 'en-US' ? 'es-419' : 'en-US';
  function applyLanguage(code) {
    const t = locales[code];
    picker.value = code;
    picker.setAttribute('aria-label', t.language);
    document.documentElement.lang = code;
    setDirection(code === 'ar' ? 'rtl' : 'ltr');
    document.querySelectorAll('[data-i]').forEach(el => { el.textContent = t[el.dataset.i]; });
    document.querySelectorAll('[data-page]').forEach(link => { link.href = link.dataset.page + (location.protocol === 'file:' ? 'index.html' : '') + '?lang=' + code; });
    document.title = 'PolyMind · ' + (t.name || t.privacyTitle);
    const date = document.querySelector('time');
    if (date) date.textContent = new Intl.DateTimeFormat(code, {dateStyle:'long',timeZone:'UTC'}).format(new Date(date.dateTime));
    document.dispatchEvent(new Event('languagechange'));
  }
  picker.onchange = () => {
    applyLanguage(picker.value);
    const url = new URL(location.href);
    url.searchParams.set('lang',picker.value);
    if (location.protocol !== 'file:') history.replaceState(null,'',url);
  };
  applyLanguage(initial);
}
