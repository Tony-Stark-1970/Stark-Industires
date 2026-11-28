'use strict';
const menu = document.querySelector('.menu');
const nav = document.getElementById('main-nav');
function setMenu(open) {
  nav.classList.toggle('show', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('show')));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('show')) { setMenu(false); menu.focus(); }
});
matchMedia('(min-width: 681px)').addEventListener('change', () => setMenu(false));

const slides = Array.from(document.querySelectorAll('[data-slide]'));
function showSlide(index) {
  const item = window.STARK_FEATURES[index];
  const title = document.getElementById('hero-title');
  title.replaceChildren();
  item.title.split('<br>').forEach((part, i) => {
    if (i) title.append(' ', document.createElement('br'));
    title.append(part.trim());
  });
  document.getElementById('hero-label').textContent = item.label;
  document.getElementById('hero-text').textContent = item.text;
  document.getElementById('hero-caption').textContent = item.caption;
  const link = document.getElementById('hero-link');
  link.href = item.link;
  link.textContent = item.cta;
  document.getElementById('slide-num').textContent = String(index + 1).padStart(2, '0');
  slides.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  document.querySelectorAll('.hero-image').forEach((img,i) => {
    img.classList.toggle('selected', i === index);
    img.setAttribute('aria-hidden', String(i !== index));
  });
}
slides.forEach((button,i) => {
  button.addEventListener('click', () => showSlide(i));
  button.addEventListener('keydown', event => {
    const step = {ArrowLeft:-1,ArrowRight:1}[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (i + step + slides.length) % slides.length;
    slides[next].focus(); showSlide(next);
  });
});
if (slides.length) showSlide(0);

const search = document.getElementById('search-dialog');
const input = document.getElementById('site-query');
const results = document.getElementById('search-results');
const status = document.querySelector('.results-status');
const searchButton = document.querySelector('.search-open');
const records = window.STARK_SEARCH;
function normalizeSearch(value) {
  return value.normalize('NFKD').toLowerCase().replaceAll('.', '').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}
function renderResults() {
  const terms = normalizeSearch(input.value).split(/\s+/).filter(Boolean);
  const matches = records.map(record => {
    const title = normalizeSearch(record.title);
    const haystack = normalizeSearch([title,record.group,record.description,record.keywords].join(' '));
    const score = terms.every(term => haystack.includes(term)) ? terms.reduce((sum,term)=>sum+(title.includes(term)?4:1),1) : 0;
    return {record,score};
  }).filter(row=>row.score).sort((a,b)=>b.score-a.score);
  const visible = terms.length ? matches : matches.slice(0,4);
  status.textContent = !terms.length ? 'Explore the archive' : matches.length ? matches.length + (matches.length === 1 ? ' result' : ' results') : 'No results. Try “tower”, “Pepper” or “Expo”.';
  results.replaceChildren(...visible.map(({record}) => {
    const link = document.createElement('a'); link.href = record.url;
    const group = document.createElement('span'); group.className='category';group.textContent=record.group;
    const title = document.createElement('strong');title.textContent=record.title;
    const desc=document.createElement('span');desc.className='result-copy';desc.textContent=record.description;
    link.append(group,title,desc);return link;
  }));
}
searchButton.addEventListener('click', () => {setMenu(false);input.value='';renderResults();search.showModal();input.focus();});
document.querySelector('.close').addEventListener('click',()=>search.close());
input.addEventListener('input',renderResults);
search.addEventListener('click', event => {
  if(event.target!==search)return;
  const rect=search.getBoundingClientRect();
  if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)search.close();
});
search.addEventListener('close',()=>searchButton.focus());

function openLinkedRecord() {
  const record = document.getElementById(window.location.hash.slice(1));
  if (record && record.tagName === 'DETAILS') record.open = true;
}
if (document.querySelector('.timeline')) {
  window.addEventListener('hashchange', openLinkedRecord);
  openLinkedRecord();
}
