(function(){
  const cats = window.CATS;
  cats.forEach(c => { c.photos = c.photos.map(p => Array.isArray(p) ? {id:p[0], cap:p[1]} : {id:p, cap:''}); });
  document.querySelectorAll('.grid[data-group]').forEach(grid => {
    cats.filter(c => c.group === grid.dataset.group).forEach(c => {
      const b = document.createElement('button');
      b.className = 'card';
      b.type = 'button';
      b.innerHTML =
        `<div class="ph"><img src="img/t/${c.cover}.jpg?v=1231d" alt="${c.title}" loading="lazy"></div>` +
        `<span class="n">${c.photos.length} φωτ.</span>` +
        `<div class="bd"><h3>${c.title}</h3><p>${c.text}</p></div>`;
      b.addEventListener('click', () => open(c, 0));
      grid.appendChild(b);
    });
  });

  const lb = document.getElementById('lb'), img = document.getElementById('lb-img'),
        title = document.getElementById('lb-title'), count = document.getElementById('lb-count'),
        thumbs = document.getElementById('lb-thumbs'), cap = document.getElementById('lb-cap');
  let cur = null, i = 0, lastFocus = null;

  function open(c, k){
    cur = c; lastFocus = document.activeElement;
    title.textContent = c.title;
    thumbs.innerHTML = '';
    c.photos.forEach((p, n) => {
      const t = document.createElement('img');
      t.src = `img/t/${p.id}.jpg?v=1231d`; t.alt = p.cap; t.title = p.cap; t.loading = 'lazy';
      t.addEventListener('click', () => show(n));
      thumbs.appendChild(t);
    });
    lb.hidden = false; document.body.style.overflow = 'hidden';
    show(k);
    document.getElementById('lb-close').focus();
    history.pushState({lb:1}, '', '#' + c.id);
  }
  function show(k){
    i = (k + cur.photos.length) % cur.photos.length;
    const ph = cur.photos[i];
    img.src = `img/p/${ph.id}.jpg?v=1231d`;
    img.alt = ph.cap || `${cur.title}, φωτογραφία ${i+1}`;
    cap.textContent = ph.cap; cap.hidden = !ph.cap;
    count.textContent = `${i+1} / ${cur.photos.length}`;
    [...thumbs.children].forEach((t, n) => t.classList.toggle('on', n === i));
    thumbs.children[i].scrollIntoView({block:'nearest', inline:'center'});
    const nx = new Image(); nx.src = `img/p/${cur.photos[(i+1) % cur.photos.length].id}.jpg?v=1231d`;
  }
  function close(fromPop){
    if (lb.hidden) return;
    lb.hidden = true; document.body.style.overflow = '';
    if (!fromPop && history.state && history.state.lb) history.back();
    if (lastFocus) lastFocus.focus();
  }
  document.getElementById('lb-close').onclick = () => close();
  document.getElementById('lb-prev').onclick = () => show(i - 1);
  document.getElementById('lb-next').onclick = () => show(i + 1);
  window.addEventListener('popstate', () => close(true));
  document.addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(i - 1);
    if (e.key === 'ArrowRight') show(i + 1);
  });
  let x0 = null;
  img.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, {passive:true});
  img.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1));
    x0 = null;
  });
  const h = location.hash.slice(1), hc = cats.find(c => c.id === h);
  if (hc) open(hc, 0);
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
})();
