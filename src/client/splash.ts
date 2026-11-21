import './base.css';
import './splash.css';
import { requestExpandedMode } from '@devvit/web/client';
import type { InitResponse } from '../shared/api';

const $ = (id: string) => document.getElementById(id);

function setText(id: string, text: string) {
  const el = $(id);
  if (el) el.textContent = text;
}

$('play')?.addEventListener('click', (e) => requestExpandedMode(e, 'game'));

async function load() {
  try {
    const res = await fetch('/api/init');
    if (!res.ok) throw new Error(String(res.status));
    const data: InitResponse = await res.json();
    const p = data.puzzle;
    if (!p) {
      setText('question', "Today's puzzle is on its way.");
      return;
    }
    const media = $('media');
    if (media) {
      let img: HTMLImageElement | HTMLVideoElement;
      if (p.post.image.video) {
        // Short clip: silent autoplaying loop, like a GIF.
        const v = document.createElement('video');
        Object.assign(v, { src: p.post.image.url, muted: true, loop: true, autoplay: true, playsInline: true });
        v.setAttribute('muted', '');
        v.setAttribute('playsinline', '');
        img = v;
      } else {
        const i = document.createElement('img');
        i.src = p.post.image.url;
        i.alt = '';
        i.referrerPolicy = 'no-referrer';
        i.decoding = 'async';
        img = i;
      }
      img.onerror = () => img.remove();
      const title = document.createElement('span');
      title.className = 'splash-title';
      const text = document.createElement('span');
      text.textContent = p.post.title;
      title.append(text);
      media.replaceChildren(img, title);
    }
    if (data.result) {
      setText('question', `You scored ${data.result.points} / 100`);
      setText('play', 'Guess which comments made it to the top');
    } else if (!data.isLatest) {
      setText('play', 'Play this puzzle');
    }
    const s = data.stats;
    if (s && s.current > 0) setText('sub', `🔥 ${s.current} day streak${s.playedLatest ? '' : ' · keep it going!'}`);
    else if (data.community) setText('sub', `${data.community.plays.toLocaleString()} players · average ${data.community.avg}`);
  } catch {
    // The button still works; the game screen shows a proper error.
  }
}

void load();
