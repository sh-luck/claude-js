document.addEventListener('DOMContentLoaded', () => {
  const TOP_COUNT = 12;

  // Small DOM helper
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const coverImg = (song, cls) => {
    const img = el('img', cls);
    img.src = song.albumCover;
    img.alt = `${song.title} 앨범 커버`;
    img.loading = 'lazy';
    return img;
  };

  // Toggle like state and adjust the displayed count
  const toNum = (str) => Number(String(str).replace(/,/g, ''));
  const toggleLike = (btn, countEl, song) => {
    const on = btn.classList.toggle('on');
    song._likes = (song._likes ?? toNum(song.likes)) + (on ? 1 : -1);
    if (countEl) countEl.textContent = song._likes.toLocaleString('ko-KR');
    btn.setAttribute('aria-pressed', on);
  };

  // ── TOP 12: slide cards ──
  const renderTop = (songs) => {
    const wrap = document.getElementById('top-list');
    songs.forEach((song) => {
      const slide = el('div', 'swiper-slide card');

      const cover = el('div', 'card-cover');
      cover.appendChild(el('span', 'card-rank', song.rank));
      cover.appendChild(coverImg(song));
      slide.appendChild(cover);

      const title = el('div', 'card-title', song.title);
      title.title = song.title;
      slide.appendChild(title);
      slide.appendChild(el('div', 'card-artist', song.artist));

      const actions = el('div', 'card-actions');
      const like = el('button', 'like-btn');
      like.type = 'button';
      like.appendChild(el('span', 'heart', '♥'));
      const count = el('span', null, song.likes);
      like.appendChild(count);
      like.addEventListener('click', () => toggleLike(like, count, song));

      const play = el('button', 'play-btn', '듣기');
      play.type = 'button';

      actions.append(like, play);
      slide.appendChild(actions);
      wrap.appendChild(slide);
    });

    new Swiper('#top-swiper', {
      slidesPerView: 1.6,
      spaceBetween: 16,
      speed: 600,
      autoplay: { delay: 4000, disableOnInteraction: false, pauseOnMouseEnter: true },
      navigation: { prevEl: '#top-prev', nextEl: '#top-next' },
      pagination: { el: '#top-dots', clickable: true },
      breakpoints: {
        640: { slidesPerView: 3, slidesPerGroup: 3, spaceBetween: 24 },
        960: { slidesPerView: 4, slidesPerGroup: 4, spaceBetween: 40 },
      },
    });
  };

  // ── Rank 13+: list rows ──
  const renderList = (songs) => {
    const list = document.getElementById('chart-list');
    songs.forEach((song) => {
      const row = el('li', 'row');

      const check = el('input', 'row-check');
      check.type = 'checkbox';
      check.setAttribute('aria-label', `${song.rank}위 선택`);
      row.appendChild(check);

      row.appendChild(coverImg(song, 'row-cover'));

      const info = el('div', 'row-info');
      const rank = el('div', 'row-rank');
      rank.appendChild(el('span', 'rank-badge', song.rank));
      info.appendChild(rank);

      const tags = el('div', 'row-tags');
      if (toNum(song.likes) >= 200000) tags.appendChild(el('span', 'tag point', '스테디셀러'));
      tags.appendChild(el('span', 'tag', '멜론차트'));
      info.appendChild(tags);

      info.appendChild(el('div', 'row-title', song.title));
      info.appendChild(el('div', 'row-artist', song.artist));

      const likes = el('div', 'row-likes');
      const count = el('b', null, song.likes);
      likes.append('♥ ', count, ' 좋아요');
      info.appendChild(likes);
      row.appendChild(info);

      const side = el('div', 'row-side');
      const heart = el('button', 'row-heart', '♥');
      heart.type = 'button';
      heart.setAttribute('aria-label', '좋아요');
      heart.addEventListener('click', () => toggleLike(heart, count, song));
      const add = el('button', 'row-btn add', '담기');
      add.type = 'button';
      const play = el('button', 'row-btn play', '듣기');
      play.type = 'button';
      side.append(heart, add, play);
      row.appendChild(side);

      list.appendChild(row);
    });
  };

  fetch('./melon.json')
    .then((res) => {
      if (!res.ok) throw new Error(res.status);
      return res.json();
    })
    .then((data) => {
      const songs = [...data.songs].sort((a, b) => a.rank - b.rank);
      document.getElementById('source-link').href = data.source;
      document.getElementById('chart-range').textContent =
        `${TOP_COUNT + 1}위 ~ ${songs.length}위`;
      renderTop(songs.slice(0, TOP_COUNT));
      renderList(songs.slice(TOP_COUNT));
    })
    .catch((err) => {
      console.error(err);
      document.getElementById('error').hidden = false;
    });
});
