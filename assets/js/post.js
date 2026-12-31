// Contents sidebar, built from the post's h2 headings.
{
  const prose = document.querySelector('.prose'), toc = document.querySelector('.toc');
  // A hand-written "Contents" list is replaced by the sidebar when there is room for it.
  const own = prose.querySelector('#contents');
  if (own) { own.classList.add('own-toc'); own.nextElementSibling?.classList.add('own-toc'); }
  const heads = [...prose.querySelectorAll('h2[id]')].filter(h => h !== own);
  if (heads.length > 2) {
    const links = heads.map(h => {
      const a = document.createElement('a');
      a.href = '#' + h.id; a.textContent = h.textContent; toc.append(a); return a;
    });
    toc.hidden = false;
    const mark = () => {
      let i = heads.findLastIndex(h => h.getBoundingClientRect().top < 140);
      links.forEach((a, n) => n === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    };
    addEventListener('scroll', mark, { passive: true }); mark();
  }
}
