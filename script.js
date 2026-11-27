// ---------- Sound effects (generated in-browser; no audio files required) ----------
const SoundFX = (() => {
  let ctx = null;
  let enabled = localStorage.getItem('mjn-sound') !== 'off';
  let lastUiSound = 0;

  function audioContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, start, duration, type = 'sine', volume = 0.045, endFreq = null) {
    const c = audioContext();
    if (!c || !enabled) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime + start);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, c.currentTime + start + duration);
    gain.gain.setValueAtTime(0.0001, c.currentTime + start);
    gain.gain.exponentialRampToValueAtTime(volume, c.currentTime + start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(c.currentTime + start);
    osc.stop(c.currentTime + start + duration + 0.03);
  }

  function play(name = 'click') {
    if (!enabled) return;
    if (name === 'click') tone(620, 0, .065, 'sine', .025, 760);
    else if (name === 'pop') {
      tone(480, 0, .09, 'sine', .035, 900);
      tone(760, .045, .10, 'sine', .022, 1100);
    } else if (name === 'sparkle') [880, 1175, 1480].forEach((f, i) => tone(f, i * .075, .22, 'sine', .028));
    else if (name === 'success') [523.25, 659.25, 783.99].forEach((f, i) => tone(f, i * .11, .28, 'sine', .04));
    else if (name === 'hug') [392, 493.88, 587.33, 783.99].forEach((f, i) => tone(f, i * .13, .42, 'sine', .035));
    else if (name === 'letter') [659.25, 783.99, 987.77, 1174.66].forEach((f, i) => tone(f, i * .09, .32, 'triangle', .03));
    else if (name === 'mood-angry') [659.25, 587.33, 523.25].forEach((f, i) => tone(f, i * .13, .24, 'sine', .022));
    else if (name === 'mood-sad') [392, 466.16, 587.33].forEach((f, i) => tone(f, i * .17, .48, 'triangle', .018));
    else if (name === 'mood-ignored') {
      tone(587.33, 0, .18, 'sine', .022);
      tone(493.88, .16, .28, 'sine', .018);
    } else if (name === 'mood-missing') [523.25, 659.25, 783.99].forEach((f, i) => tone(f, i * .22, .58, 'sine', .018));
    else if (name === 'mood-dramatic') {
      tone(330, 0, .16, 'triangle', .025, 660);
      tone(660, .12, .12, 'sine', .018, 880);
    } else if (name === 'mood-smile') [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * .085, .25, 'sine', .022));
  }

  function setEnabled(value) {
    enabled = value;
    localStorage.setItem('mjn-sound', enabled ? 'on' : 'off');
    updateButton();
    if (enabled) play('success');
  }

  function updateButton() {
    const button = document.querySelector('#soundToggle');
    if (button) {
      button.textContent = enabled ? '🔊' : '🔇';
      button.title = enabled ? 'Sound effects on' : 'Sound effects off';
      button.setAttribute('aria-label', button.title);
      button.classList.toggle('sound-off', !enabled);
    }
  }

  function init() {
    updateButton();
    const toggle = document.querySelector('#soundToggle');
    if (toggle) toggle.addEventListener('click', () => setEnabled(!enabled));

    document.addEventListener('click', event => {
      const target = event.target.closest('button, .mood-option, .chip, nav a');
      if (!target || target.id === 'soundToggle' || target.id === 'musicToggle') return;
      const now = Date.now();
      if (now - lastUiSound > 75) {
        lastUiSound = now;
        play('click');
      }
    });

    document.querySelector('#surpriseTop')?.addEventListener('click', () => play('sparkle'));
    document.querySelector('#anotherSurprise')?.addEventListener('click', () => play('sparkle'));
    document.querySelector('#sendHug')?.addEventListener('click', () => play('hug'));
    document.querySelector('#letterForm')?.addEventListener('submit', () => play('letter'));
    document.querySelector('#generateSorry')?.addEventListener('click', () => play('pop'));
    document.querySelector('#newPoem')?.addEventListener('click', () => play('sparkle'));
  }

  return { init, play, setEnabled };
})();

// ---------- Continuous Background Music (assets/maan-meri-jaan.mp3) ----------
const BgMusic = (() => {
  const audio = new Audio('assets/maan-meri-jaan.mp3');
  audio.loop = true;
  audio.preload = 'auto';
  audio.volume = 0.28;

  let enabled = localStorage.getItem('mjn-music') !== 'off';
  let unlocked = false;

  function updateButton() {
    const btn = document.querySelector('#musicToggle');
    if (!btn) return;
    btn.textContent = enabled ? '🎵' : '🎶';
    btn.title = enabled ? 'Background music on (click to turn off)' : 'Background music off (click to turn on)';
    btn.setAttribute('aria-label', btn.title);
    btn.classList.toggle('music-off', !enabled);
  }

  async function tryPlay() {
    if (!enabled) return;
    try {
      await audio.play();
      unlocked = true;
    } catch (e) {}
  }

  function setEnabled(value) {
    enabled = value;
    localStorage.setItem('mjn-music', enabled ? 'on' : 'off');
    updateButton();
    if (enabled) {
      tryPlay();
    } else {
      audio.pause();
    }
  }

  function init() {
    updateButton();
    document.querySelector('#musicToggle')?.addEventListener('click', e => {
      e.stopPropagation();
      setEnabled(!enabled);
    });

    tryPlay();

    const unlockOnce = () => {
      if (!unlocked && enabled) tryPlay();
    };
    document.addEventListener('pointerdown', unlockOnce, { passive: true });
    document.addEventListener('keydown', unlockOnce, { passive: true });
  }

  return { init, setEnabled, audio };
})();

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

// ---------- Non-Repeating Shuffle Deck Helper ----------
const decks = {};
function nextFromDeck(key, list, currentVal = '') {
  if (!decks[key] || decks[key].length === 0) {
    decks[key] = [...list];
    for (let i = decks[key].length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [decks[key][i], decks[key][j]] = [decks[key][j], decks[key][i]];
    }
    const last = decks[key][decks[key].length - 1];
    if (decks[key].length > 1 && JSON.stringify(last) === JSON.stringify(currentVal)) {
      [decks[key][0], decks[key][decks[key].length - 1]] = [decks[key][decks[key].length - 1], decks[key][0]];
    }
  }
  return decks[key].pop();
}

// ---------- Decorated Shareable Image Card Generator (Canvas with Nunito) ----------
async function shareAsImage({
  badge = 'MAN JA NA!',
  heading = '',
  body = '',
  footer = 'A little fight. A lot of love.',
  theme = 'pink',
  filename = 'man-ja-na-note.png'
}) {
  try {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
  } catch (e) {}

  const W = 1080, H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const palettes = {
    pink: {
      bg: ['#ff75a0', '#ff9ebb', '#ffc2d9', '#e5b8f4'],
      glow1: 'rgba(255, 240, 247, 0.42)',
      glow2: 'rgba(183, 138, 224, 0.34)',
      card: 'rgba(255, 250, 252, 0.93)',
      border: 'rgba(232, 93, 139, 0.35)',
      pillBg: 'rgba(232, 93, 139, 0.14)',
      accent: '#c9386b',
      ink: '#2f1d2e',
      muted: '#87687c',
      ornament: 'rgba(232, 93, 139, 0.22)'
    },
    lavender: {
      bg: ['#9d7cf0', '#c29cf7', '#f3b8dc', '#ffe0ee'],
      glow1: 'rgba(255, 255, 255, 0.38)',
      glow2: 'rgba(123, 86, 224, 0.32)',
      card: 'rgba(253, 250, 255, 0.93)',
      border: 'rgba(154, 108, 226, 0.35)',
      pillBg: 'rgba(154, 108, 226, 0.14)',
      accent: '#753ec9',
      ink: '#2b1e3d',
      muted: '#7c6a94',
      ornament: 'rgba(154, 108, 226, 0.22)'
    },
    warm: {
      bg: ['#ff9a76', '#ffbe88', '#ffdca8', '#f7b2c4'],
      glow1: 'rgba(255, 252, 242, 0.45)',
      glow2: 'rgba(232, 93, 139, 0.26)',
      card: 'rgba(255, 251, 244, 0.94)',
      border: 'rgba(214, 106, 132, 0.35)',
      pillBg: 'rgba(214, 106, 132, 0.14)',
      accent: '#bd4568',
      ink: '#3b262d',
      muted: '#8a6b73',
      ornament: 'rgba(214, 106, 132, 0.22)'
    },
    mint: {
      bg: ['#5ec2b7', '#8fd8cf', '#c8ece6', '#f7c8dc'],
      glow1: 'rgba(255, 255, 255, 0.42)',
      glow2: 'rgba(232, 93, 139, 0.24)',
      card: 'rgba(249, 254, 253, 0.93)',
      border: 'rgba(62, 138, 132, 0.35)',
      pillBg: 'rgba(62, 138, 132, 0.14)',
      accent: '#2b736e',
      ink: '#1f3636',
      muted: '#5f7d7b',
      ornament: 'rgba(62, 138, 132, 0.22)'
    }
  };

  const p = palettes[theme] || palettes.pink;

  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, p.bg[0]);
  bgGrad.addColorStop(0.38, p.bg[1]);
  bgGrad.addColorStop(0.72, p.bg[2]);
  bgGrad.addColorStop(1, p.bg[3]);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  const orb1 = ctx.createRadialGradient(140, 160, 20, 140, 160, 320);
  orb1.addColorStop(0, p.glow1);
  orb1.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = orb1;
  ctx.beginPath(); ctx.arc(140, 160, 320, 0, Math.PI * 2); ctx.fill();

  const orb2 = ctx.createRadialGradient(940, 1190, 25, 940, 1190, 360);
  orb2.addColorStop(0, p.glow2);
  orb2.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = orb2;
  ctx.beginPath(); ctx.arc(940, 1190, 360, 0, Math.PI * 2); ctx.fill();

  const outerPad = 52;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(outerPad, outerPad, W - outerPad * 2, H - outerPad * 2, 52);
  ctx.stroke();

  const pad = 88;
  const cardW = W - pad * 2;
  const cardH = H - pad * 2;

  ctx.save();
  ctx.shadowColor = 'rgba(52, 24, 46, 0.16)';
  ctx.shadowBlur = 45;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = p.card;
  ctx.beginPath();
  ctx.roundRect(pad, pad, cardW, cardH, 42);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(pad, pad, cardW, cardH, 42);
  ctx.stroke();

  ctx.strokeStyle = p.ornament;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(pad + 18, pad + 18, cardW - 36, cardH - 36, 30);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = p.ornament;
  ctx.font = '800 32px "Nunito", "Segoe UI", Arial, sans-serif';
  ctx.fillText('✦', pad + 62, pad + 76);
  ctx.fillText('♡', W - pad - 62, pad + 76);
  ctx.fillText('♡', pad + 62, H - pad - 54);
  ctx.fillText('✦', W - pad - 62, H - pad - 54);

  ctx.font = '800 22px "Nunito", "Segoe UI", Arial, sans-serif';
  const badgeText = badge.toUpperCase();
  const badgeW = Math.max(240, ctx.measureText(badgeText).width + 76);
  const pillX = (W - badgeW) / 2;
  const pillY = 152;

  ctx.fillStyle = p.pillBg;
  ctx.beginPath();
  ctx.roundRect(pillX, pillY, badgeW, 54, 27);
  ctx.fill();

  ctx.strokeStyle = p.border;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = p.accent;
  ctx.fillText(badgeText, W / 2, pillY + 35);

  ctx.fillStyle = p.pillBg;
  ctx.beginPath();
  ctx.arc(W / 2, 268, 38, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = p.accent;
  ctx.font = '800 36px "Nunito", "Segoe UI", Arial, sans-serif';
  ctx.fillText('♥', W / 2, 281);

  ctx.strokeStyle = p.ornament;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 90, 326);
  ctx.lineTo(W / 2 + 90, 326);
  ctx.stroke();

  function wrapLines(text, maxWidth, font) {
    ctx.font = font;
    const paragraphs = String(text).split('\n');
    const lines = [];
    paragraphs.forEach(par => {
      const trimmed = par.trim();
      if (!trimmed) {
        lines.push('');
        return;
      }
      const words = trimmed.split(/\s+/);
      let line = '';
      words.forEach(word => {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > maxWidth && line) {
          lines.push(line);
          line = word;
        } else {
          line = test;
        }
      });
      if (line) lines.push(line);
    });
    return lines;
  }

  const maxTextW = W - 260;
  let cursorY = 392;

  if (heading) {
    const hFont = 'italic 800 42px "Nunito", "Noto Sans Bengali", "Noto Sans Devanagari", "Segoe UI", Arial, sans-serif';
    const hLines = wrapLines(heading, maxTextW, hFont);
    ctx.fillStyle = p.accent;
    hLines.forEach(line => {
      ctx.fillText(line, W / 2, cursorY);
      cursorY += 56;
    });
    cursorY += 20;
  }

  const cleanBody = body.trim();
  let fontSize = cleanBody.length > 360 ? 32 : cleanBody.length > 220 ? 38 : cleanBody.length > 120 ? 44 : 50;
  const lineHeight = Math.round(fontSize * 1.48);
  const bodyFont = `700 ${fontSize}px "Nunito", "Noto Sans Bengali", "Noto Sans Devanagari", "Segoe UI", Arial, sans-serif`;
  const bLines = wrapLines(cleanBody, maxTextW, bodyFont);

  const availableTop = cursorY;
  const availableBottom = H - 255;
  const blockH = bLines.length * lineHeight;
  let textY = Math.max(availableTop + 24, availableTop + (availableBottom - availableTop - blockH) / 2);

  ctx.fillStyle = p.ink;
  ctx.font = bodyFont;
  bLines.forEach(line => {
    if (line === '') {
      textY += lineHeight * 0.55;
    } else {
      ctx.fillText(line, W / 2, textY);
      textY += lineHeight;
    }
  });

  ctx.strokeStyle = p.ornament;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 140, H - 222);
  ctx.lineTo(W / 2 + 140, H - 222);
  ctx.stroke();

  if (footer) {
    ctx.fillStyle = p.muted;
    ctx.font = '700 25px "Nunito", "Noto Sans Bengali", "Noto Sans Devanagari", "Segoe UI", Arial, sans-serif';
    ctx.fillText(footer, W / 2, H - 176);
  }

  ctx.fillStyle = p.accent;
  ctx.font = '900 22px "Nunito", "Segoe UI", Arial, sans-serif';
  ctx.fillText('MAN JA NA! ♥', W / 2, H - 128);

  SoundFX.play('sparkle');

  canvas.toBlob(async blob => {
    if (!blob) return;
    const file = new File([blob], filename, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: 'MAN JA NA!' });
        return;
      } catch (e) {
        if (e.name === 'AbortError') return;
      }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast('Decorated card saved! Ready to share 📸💗');
  }, 'image/png');
}

// ---------- Expanded Content Banks ----------
const sorryBank = {
  heartfelt: [
    "I know I messed up, and I'm genuinely sorry. I don't want to win an argument; I want to understand you and make things better. ❤️",
    "You deserved more patience from me. I'm listening, I'm learning, and I'm sorry for the way I made you feel.",
    "I can't undo what happened, but I can own my part and do better. Whenever you're ready, I'd really like to talk.",
    "Your feelings matter to me. I should have listened instead of reacting. I'm truly sorry.",
    "I hate knowing I caused you hurt. Take all the time you need—I'm right here when you're ready to talk.",
    "Being right means nothing to me if it costs your smile. I'm sorry, and I want to make this right.",
    "You mean too much to me for pride to get in the way. I'm sorry for my mistake, and I appreciate your patience with me.",
    "I've been thinking about what you said, and you were right. I'm sorry I didn't see it clearly in the moment.",
    "No excuses, no defensiveness—just an honest apology from someone who cares deeply about you. ❤️",
    "I value our peace way more than my ego. I'm sorry for hurting you today."
  ],
  cute: [
    "Can we press the tiny reset button? 🥺 I owe you a proper apology and maybe one very long hug.",
    "Official announcement: I was being a certified silly goose. I'm sorry, favourite human. 🪿💗",
    "I brought no excuses, only a soft heart and a very sincere sorry. Can we talk?",
    "My brain chose drama when it should have chosen kindness. I'm sorry, you lovely human.",
    "Sending one (1) tiny bear with a big sign that says: I'm really sorry, please forgive me. 🧸💌",
    "I promise to share my snacks AND listen properly. Can we call a truce? 🍪🥺",
    "Warning: my heart feels 10x heavier when you're upset with me. Sorry, jaan. 💗",
    "If apologies came with puppy eyes, mine would be working overtime right now. I'm sorry! 🐶",
    "Can I trade one heartfelt 'I'm sorry' for half a smile? Even 10% of a smile works! 🥺",
    "I messed up, and now my favourite person is mad at me. Worst timeline ever. Sorry! 💔"
  ],
  funny: [
    "I would like to formally apologise for my recent behaviour. My common sense was apparently on airplane mode. 😭",
    "Breaking news: local human admits they were wrong. More at 9. I'm sorry, okay?",
    "I have reviewed the evidence and the court finds me guilty of being a goof. Sorry!",
    "Can I interest you in one apology, two snacks and zero arguments? Only if you're ready. 😂",
    "In my defense, my brain cells were on a coffee break. They're back now and they say I'm sorry! ☕",
    "I'm not saying I'm dramatic, but I already drafted my apology speech in 3 languages. Sorry! 😭",
    "Terms & Conditions accepted: You were right, I was wrong, and I owe you food. 🍕",
    "Error 404: My maturity was not found earlier. Rebooting now... I'm sorry! 💻❤️",
    "I brought a white flag and your favourite treat. Do we have a peace treaty? 🏳️🍫",
    "My ego has officially resigned from its position. I'm sorry, please stop giving me the silent treatment! 😂"
  ],
  romantic: [
    "Even on difficult days, I want to treat your heart gently. I'm sorry I didn't do that today. ❤️",
    "You're not someone I want to fight against. You're someone I want to understand, grow with and care for.",
    "If my words felt like thorns, I'm sorry. You deserve softness, honesty and respect.",
    "I care about us more than being right. I'm sorry, and I'm ready to listen.",
    "Every storm passes, and you're still the person I want beside me when the sky clears. I'm sorry. 🌙",
    "Your heart is my favourite place to be, and I never want to be the reason it aches. I'm truly sorry. 💗",
    "Loving you means learning how to love you better every single day. Forgive me for today's slip. ❤️",
    "No distance, no mood, and no bad day could ever change how deeply I care for you. I'm sorry.",
    "Let me hold your hand and start this day over. You mean the world to me. ✨"
  ],
  short: [
    "I'm sorry. I hear you, and I want to make this right. ❤️",
    "I was wrong. No excuses. Can we talk when you're ready?",
    "Your feelings matter. I'm sorry I hurt you.",
    "I care about you. I'm sorry. 🥺",
    "I messed up. Thank you for being patient with me. 💗",
    "No pride, just love—I'm really sorry.",
    "You're right, and I'm sorry. Let's talk whenever you feel ready.",
    "Missing your smile already. I'm sorry. ❤️"
  ]
};

const poems = {
  en: {
    romantic: [
      "If I could wrap a smile in a note,<br>I'd send a thousand, just to help you float.<br>No perfect words, no grand display,<br>Just hoping we find our way today. 💗",
      "You are the calm in my noisy day,<br>The little sunshine that finds its way.<br>In all the things I forget to say,<br>You matter to me, every day.",
      "Even when clouds hide the afternoon blue,<br>My favourite place is still next to you.<br>One little spark, one gentle start,<br>You hold the warmest corner of my heart. ❤️",
      "Not every moment is poetry and grace,<br>Yet everything softens when I see your face.<br>Through little storms and skies that clear,<br>I'm always grateful to have you near. ✨",
      "You don't need stars to light the night,<br>One smile from you makes everything bright.<br>In every season, near or far,<br>My favourite magic is who you are. 🌙"
    ],
    sorry: [
      "No perfect line, no grand excuse,<br>Just a heart that wants to make things smooth.<br>I'll listen more, let pride depart,<br>And meet you gently, heart to heart. ❤️",
      "I may not get each moment right,<br>But I can choose to make things right.<br>When you're ready, we'll talk it through,<br>With honest words and care for you.",
      "If my careless words caused any pain,<br>Let honesty wash away the strain.<br>I'm lowering walls and letting go of pride,<br>Because I only want to be on your side. 💗",
      "A tiny crack doesn't break the whole,<br>When love and patience mend the soul.<br>Take all the space you need today,<br>I'm right here when you're ready to say. 🌷"
    ],
    funny: [
      "Roses are red, my timing is late,<br>I brought an apology and a snack to the gate. 🍪",
      "My ego took a little flight,<br>It has returned. We can talk tonight? 😂",
      "Violets are blue, my brain took a nap,<br>Please forgive me before I send another bad rap. 🎤😭",
      "I searched the whole internet for a clever line,<br>Turns out just saying 'I'm sorry' works fine! 💗"
    ],
    sad: [
      "Some days are cloudy, some words go wrong,<br>Still kindness can help us both grow strong.<br>Take all the time you need to do,<br>I'll keep a little care for you.",
      "Silence feels heavy when hearts feel sore,<br>Still love leaves a light beneath the door.<br>Whenever you're ready to let me in,<br>We'll take a breath and start again. 🌙",
      "Even quiet hearts still hope to mend,<br>Not as opponents, just friend to friend.<br>No rush at all, no heavy plea,<br>Just sending warmth from me to thee. 🤍"
    ]
  },
  hi: {
    romantic: [
      "तेरी हँसी से दिन सँवर जाता है,<br>तेरा साथ हर पल निखर जाता है।<br>लफ़्ज़ कम पड़ जाएँ तो क्या,<br>दिल हर बार तुझे ही चाहता है। ❤️",
      "नाराज़गी भी अपनी जगह प्यारी है,<br>बस तेरी मुस्कान सबसे न्यारी है।",
      "तेरे बिना हर शाम अधूरी लगती है,<br>तेरी एक झलक ही ज़रूरी लगती है।<br>रूठना-मनाना तो चलता रहेगा,<br>पर तू हर हाल में मेरी पूरी दुनिया लगती है। 💗",
      "हज़ारों बातें हैं जो कहनी हैं तुमसे,<br>पर सबसे पहले बस तुम्हारी मुस्कान देखनी है। ✨"
    ],
    sorry: [
      "गलती हुई, ये मानता हूँ,<br>तेरी हर बात अब जानता हूँ।<br>जब मन हो तब बात करेंगे,<br>मिलकर हर उलझन सुलझाएँगे। ❤️",
      "माना कि लफ़्ज़ थोड़े बहक गए थे,<br>पर दिल में प्यार आज भी उतना ही है।<br>माफ़ कर दो इस नादानी को,<br>तुम्हारे बिना हर पल सूना ही है। 🥺",
      "जिद नहीं, बस तेरा साथ चाहिए,<br>हर उलझन में तेरा हाथ चाहिए।<br>सॉरी दिल से कह रहा हूँ आज,<br>फिर से वही प्यारी सी बात चाहिए। 💗"
    ],
    funny: [
      "गुस्सा थोड़ा कम कर दो यार,<br>सॉरी के साथ लाया हूँ प्यार। 😂",
      "दिमाग़ थोड़ा छुट्टी पर गया था,<br>अब वापस आ गया है—सॉरी बोलने! 😭🍫",
      "तुम्हारी नाक पर गुस्सा जँचता तो है,<br>पर मुस्कान ज़्यादा क्यूट लगती है! 🥺😂"
    ],
    sad: [
      "खामोशी को थोड़ा वक्त दे दो,<br>दिल की बात कहने की जगह दे दो।",
      "कभी-कभी बातें उलझ जाती हैं,<br>पर अपनापन वही रहता है।<br>जब दिल हल्का हो तब बात करना,<br>मैं यहीं हूँ। 🤍"
    ]
  },
  bn: {
    romantic: [
      "তোমার হাসি সকালবেলার রোদ,<br>তোমার কথায় কমে মনের অবসাদ।<br>হাজার কথার ভিড়ে শুধু এইটুকু চাই,<br>তোমার পাশে একটু জায়গা যেন পাই। ❤️",
      "অভিমান থাক, তবু হাতটা রেখো হাতে,<br>ভালো থাকি দুজন, একসাথে পথ চলাতে।",
      "মেঘলা দিনেও তুমি আমার রোদ্দুর,<br>তোমার সাথেই যেতে চাই বহুদূর।<br>ছোট্ট রাগ আর একটুখানি ভালোবাসায়,<br>থাকুক না আমাদের গল্পটা মধুর। 💗",
      "সব কথা তো মুখে বলা যায় না,<br>তবু মনটা প্রতিবার তোমাকেই চায়। ✨"
    ],
    sorry: [
      "ভুল করেছি, সেটা আজ মানছি,<br>তোমার কথাগুলো মন দিয়ে শুনছি।<br>সময় নাও, তাড়া দেব না আর,<br>মন থেকে বলছি—দুঃখিত এবার। ❤️",
      "অভিমানের মেঘটা এবার সরিয়ে দাও,<br>একটু হেসে আবার কথা বলো।<br>আমার ভুলের জন্য সত্যিই দুঃখিত,<br>চলো সব ঠিক করে নিই চলো। 🥺",
      "জিততে চাই না কোনো তর্কে আর,<br>শুধু তোমার হাসিটাই সবচেয়ে দরকার। 💗"
    ],
    funny: [
      "রাগটা একটু কমাও প্লিজ,<br>সরি বলছি—চকলেট দেব ফ্রি! 🍫😂",
      "আমার বুদ্ধিটা একটু হ্যাং হয়ে গিয়েছিল,<br>রিস্টার্ট করে এখন সরি বলছে! 😭💻",
      "মুখ গোমড়া করে থাকলে কিউটি লাগে ঠিকই,<br>তবে হাসলে আরও বেশি ভালো লাগে! 🥺😂"
    ],
    sad: [
      "মন খারাপের মেঘ কেটে যাক,<br>একটু হাসি ফিরে আসুক।",
      "নীরবতাকে একটু সময় দাও,<br>সব অভিমান একদিন ঠিক গলে যাবে।<br>আমি পাশেই আছি। 🤍"
    ]
  }
};

const moodTips = {
  angry: ["🫶", "Let's lower the temperature.", "A sincere apology works better than a hundred excuses. Start gently, listen properly, and give them room to feel heard."],
  sad: ["🌷", "A softer moment might help.", "Try a kind message without demanding a reply. Let them know they're not alone, and ask what support would feel good."],
  ignored: ["📨", "One calm message. Then space.", "Send something warm and clear, then let them choose when to respond. Repeated messages can feel like pressure."],
  missing: ["🌙", "Send a little piece of you.", "Share a favourite memory, a song or a voice note. Small, thoughtful gestures can make distance feel gentler."],
  dramatic: ["🎭", "A little humour, if it feels right.", "A gentle joke can lighten the mood when both people are ready. Make sure the joke doesn't dismiss what anyone is feeling."],
  smile: ["💗", "No occasion needed for kindness.", "Send a compliment, share a song or remind them of a small thing you love about them."]
};

const tipsExtra = [
  "Try asking: “Would you like me to listen, help, or give you a little space?”",
  "A specific apology feels more meaningful than a generic one.",
  "A small thoughtful gesture can say more than a long paragraph.",
  "Don't rush the repair. Understanding takes the time it takes.",
  "Validate their feelings first before explaining your side of the story.",
  "Sometimes 'I understand why you felt hurt' heals faster than 'I didn't mean to'.",
  "Send their favourite snack or song with a simple 'Thinking of you'.",
  "A 10-second voice note often carries warmth that plain text misses."
];

const jokes = [
  "Relationship status: waiting for the other person to say “I'm not angry” in a tone that means it.",
  "We said we'd watch one episode. Now it's 2:47 AM and we're emotionally invested in fictional people.",
  "Couple maths: “I'm fine” × 100 = please ask me what's wrong (gently).",
  "Love is sharing your fries. True love is giving the last one without being asked.",
  "Our biggest adventure? Deciding what to eat for 45 minutes.",
  "Me: 'Are you mad?' Them: 'No.' Narrator: They were, in fact, extremely mad.",
  "Nothing tests a relationship quite like assembling furniture or giving directions in traffic.",
  "Saying 'calm down' in an argument is the fastest way to unlock boss-level difficulty.",
  "Love is sending memes at 1 AM while pretending you're mad at each other.",
  "I'm sorry for what I said when I was hungry. That was my alter ego."
];

const compliments = [
  "You make ordinary days feel like the best part of a movie.",
  "Your smile deserves its own little fan club.",
  "You have a way of making people feel seen. That's rare and lovely.",
  "The world feels a little kinder with you in it.",
  "You are someone's favourite kind of wonderful.",
  "Your laugh is genuinely one of the best sounds on this planet.",
  "Being around you feels like taking off uncomfortable shoes after a long day.",
  "You bring warmth into every room and every conversation you touch.",
  "Anyone who gets to call you theirs is ridiculously lucky.",
  "You have the rare superpower of turning stressful days into soft ones."
];

const surprises = [
  ["You are someone's favourite notification.", "Don't forget to tell them that, too. 💗"],
  ["A tiny reminder:", "Being understood is lovely. Understanding someone is love, too."],
  ["Plot twist!", "The best love story includes two people who keep learning."],
  ["Today's mission:", "Send one genuine compliment. No occasion required."],
  ["A little truth:", "You don't have to fix everything in one conversation. Start with kindness."],
  ["Soft reminder:", "A 20-second hug literally lowers stress. Go collect yours! 🤗"],
  ["Good news:", "Most arguments shrink by 80% after good food and an honest 'I'm sorry'."]
];

let selectedMood = 'angry', poemCategory = 'romantic', currentLetter = '', currentLetterUrl = location.href;

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast('Copied with love! 💗');
  } catch {
    const x = document.createElement('textarea');
    x.value = text;
    document.body.append(x);
    x.select();
    document.execCommand('copy');
    x.remove();
    toast('Copied with love! 💗');
  }
}

async function shareText(title, text) {
  if (navigator.share) {
    try { await navigator.share({ title, text }); } catch (e) {}
  } else copyText(text);
}

// ---------- Mood Fix ----------
function updateMood() {
  const d = moodTips[selectedMood];
  $('#resultIcon').textContent = d[0];
  $('#resultTitle').textContent = d[1];
  $('#resultText').textContent = d[2];
}
$$('.mood-option').forEach(b => b.addEventListener('click', () => {
  $$('.mood-option').forEach(x => x.classList.remove('selected'));
  b.classList.add('selected');
  selectedMood = b.dataset.mood;
  updateMood();
  SoundFX.play('mood-' + selectedMood);
}));
$('#newMoodTip')?.addEventListener('click', () => {
  $('#resultText').textContent = nextFromDeck('mood-tips', tipsExtra, $('#resultText').textContent);
  SoundFX.play('sparkle');
});
if ($('#imgMood')) {
  $('#imgMood').onclick = () => shareAsImage({
    badge: 'MOOD REPAIR PLAN',
    heading: $('#resultTitle').textContent,
    body: $('#resultText').textContent,
    footer: 'One kind step at a time ♥',
    theme: 'pink',
    filename: 'mood-plan.png'
  });
}

// ---------- Sorry Zone ----------
function genSorry() {
  const tone = $('#sorryTone').value;
  $('#sorryMessage').textContent = nextFromDeck('sorry-' + tone, sorryBank[tone], $('#sorryMessage').textContent);
}
$('#generateSorry').onclick = genSorry;
$('#nextSorry').onclick = genSorry;
$('#copySorry').onclick = () => copyText($('#sorryMessage').textContent);
$('#shareSorry').onclick = () => shareText('A little apology', $('#sorryMessage').textContent);
if ($('#imgSorry')) {
  $('#imgSorry').onclick = () => shareAsImage({
    badge: 'A LITTLE APOLOGY',
    body: `“${$('#sorryMessage').textContent}”`,
    footer: 'Sent with honesty & care',
    theme: 'pink',
    filename: 'sorry-card.png'
  });
}

// ---------- Shayari Studio ----------
function genPoem() {
  const lang = $('#shayariLanguage').value;
  const arr = (poems[lang] || poems.en)[poemCategory] || poems[lang].romantic;
  $('#poemText').innerHTML = nextFromDeck(`poem-${lang}-${poemCategory}`, arr, $('#poemText').innerHTML);
  $('#poemAuthor').textContent = lang === 'bn' ? '— ভালোবাসার ছোট্ট চিঠি' : lang === 'hi' ? '— दिल से' : '— A little love note';
}
$$('#shayariCategories .chip').forEach(b => b.onclick = () => {
  $$('#shayariCategories .chip').forEach(x => x.classList.remove('active'));
  b.classList.add('active');
  poemCategory = b.dataset.category;
  genPoem();
});
$('#shayariLanguage').onchange = genPoem;
$('#newPoem').onclick = genPoem;
$('#copyPoem').onclick = () => copyText($('#poemText').innerText);
if ($('#imgPoem')) {
  $('#imgPoem').onclick = () => shareAsImage({
    badge: 'SHAYARI STUDIO',
    body: $('#poemText').innerText,
    footer: $('#poemAuthor').textContent,
    theme: 'lavender',
    filename: 'shayari-card.png'
  });
}

// ---------- Smile Factory ----------
$('#newJoke').onclick = () => $('#jokeText').textContent = nextFromDeck('jokes', jokes, $('#jokeText').textContent);
$('#newCompliment').onclick = () => $('#complimentText').textContent = nextFromDeck('compliments', compliments, $('#complimentText').textContent);

if ($('#imgJoke')) {
  $('#imgJoke').onclick = () => shareAsImage({
    badge: 'SMILE FACTORY',
    body: $('#jokeText').textContent,
    footer: 'Emergency smile delivery 😂',
    theme: 'mint',
    filename: 'relationship-joke.png'
  });
}
if ($('#imgCompliment')) {
  $('#imgCompliment').onclick = () => shareAsImage({
    badge: 'JUST FOR YOU',
    body: $('#complimentText').textContent,
    footer: 'A little reminder of how lovely you are 🌷',
    theme: 'pink',
    filename: 'compliment-card.png'
  });
}

$('#sendHug').onclick = () => {
  const h = $('#hugEmoji');
  h.textContent = '🤗';
  h.classList.remove('hug-pop');
  void h.offsetWidth;
  h.classList.add('hug-pop');
  $('#hugText').textContent = 'HUG DELIVERED! A little warmth is on its way. 💗';
  for (let i = 0; i < 12; i++) {
    const s = document.createElement('span');
    s.textContent = ['♥', '♡', '✦'][i % 3];
    s.className = 'burst';
    s.style.left = (20 + Math.random() * 60) + '%';
    s.style.top = (20 + Math.random() * 60) + '%';
    $('#hugEmoji').parentElement.append(s);
    setTimeout(() => s.remove(), 1100);
  }
};

// ---------- Love Letter & Shareable URL ----------
const letterTemplates = {
  en: {
    heartfelt: "I know things aren't always perfect, but I care about us and I want us to keep understanding each other. You matter to me more than winning an argument. Thank you for being you.",
    romantic: "If I could make one wish, it would be for more little moments with you — more laughter, more honest talks, and more memories. You make my world feel warmer.",
    cute: "Just a tiny reminder that you're ridiculously special to me. I hope this note makes your day a little softer. Sending you the biggest virtual hug!",
    funny: "I have prepared this very official document to confirm that you are a top-tier human and I am lucky to know you. Please accept one (1) imaginary cupcake. 🧁",
    sorry: "I'm sorry for my part in what happened. I want to understand how it felt for you, take responsibility and do better. No pressure to reply before you're ready."
  },
  hi: {
    heartfelt: "हर दिन सब कुछ परफेक्ट नहीं होता, लेकिन मैं चाहता हूँ कि हम एक-दूसरे को समझते रहें। तुम्हारी भावनाएँ मेरे लिए मायने रखती हैं।",
    romantic: "तुम्हारे साथ बिताए छोटे-छोटे पल मेरे लिए बहुत खास हैं। तुम्हारी मुस्कान मेरे दिन को खूबसूरत बना देती है।",
    cute: "बस इतना याद दिलाना था कि तुम बहुत खास हो। तुम्हारे लिए ढेर सारा प्यार और एक बड़ी सी झप्पी! 🤗",
    funny: "यह आधिकारिक सूचना है कि तुम बहुत प्यारे इंसान हो और तुम्हें परेशान करना मेरा शौक़ है। 😂",
    sorry: "जो हुआ उसमें मेरी गलती के लिए माफ़ी चाहता हूँ। मैं तुम्हारी बात समझना और आगे बेहतर करना चाहता हूँ।"
  },
  bn: {
    heartfelt: "সব দিন সবকিছু নিখুঁত হয় না, তবু আমি চাই আমরা একে অপরকে বুঝতে শিখি। তোমার অনুভূতিগুলো আমার কাছে সত্যিই গুরুত্বপূর্ণ।",
    romantic: "তোমার সঙ্গে কাটানো ছোট ছোট মুহূর্তগুলোই আমার কাছে অনেক বড়। তোমার হাসিতে আমার দিনটা সুন্দর হয়ে যায়।",
    cute: "শুধু মনে করিয়ে দিতে চাই, তুমি ভীষণ স্পেশাল। তোমার জন্য একরাশ ভালোবাসা আর একটা ভার্চুয়াল আলিঙ্গন! 🤗",
    funny: "এটি একটি সরকারি ঘোষণা—তুমি ভীষণ মিষ্টি একজন মানুষ, আর তোমাকে বিরক্ত করা আমার প্রিয় কাজ! 😂",
    sorry: "যা হয়েছে, তাতে আমার ভুলের জন্য আমি সত্যিই দুঃখিত। তোমার কথা বুঝতে চাই এবং ভবিষ্যতে আরও ভালো করতে চাই।"
  }
};

function buildShareUrl(payload) {
  const encoded = btoa(encodeURIComponent(JSON.stringify(payload)));
  return `${location.origin}${location.pathname}#note=${encoded}`;
}

function checkSharedLetter() {
  if (!location.hash.startsWith('#note=')) return;
  try {
    const raw = decodeURIComponent(atob(location.hash.slice(6)));
    const data = JSON.parse(raw);
    $('#letterGreeting').textContent = data.greeting;
    $('#letterBody').textContent = data.body;
    $('#letterSignoff').textContent = data.signoff;
    currentLetter = `${data.greeting}\n\n${data.body}\n\n${data.signoff}`;
    currentLetterUrl = location.href;
    $('#letterOutput').classList.remove('hidden');
    setTimeout(() => $('#letterOutput').scrollIntoView({ behavior: 'smooth' }), 200);
  } catch (e) {}
}

$('#letterForm').addEventListener('submit', e => {
  e.preventDefault();
  const lang = $('#letterLanguage').value;
  const tone = $('#letterTone').value;
  const to = $('#recipientName').value.trim() || ({ bn: 'আমার প্রিয় মানুষ', hi: 'मेरे प्यारे इंसान', en: 'my favourite human' }[lang]);
  const from = $('#senderName').value.trim();
  const extra = $('#letterExtra').value.trim();
  const greet = { en: `Hey, ${to}...`, hi: `प्रिय ${to}...`, bn: `প্রিয় ${to}...` };
  const base = letterTemplates[lang][tone];
  const body = base + (extra ? '\n\n' + extra : '');
  const signoff = (lang === 'bn' ? 'অনেক ভালোবাসা,' : lang === 'hi' ? 'ढेर सारा प्यार,' : 'With lots of love,') + '\n' + (from || 'Someone who cares about you') + ' ♥';

  $('#letterGreeting').textContent = greet[lang];
  $('#letterBody').textContent = body;
  $('#letterSignoff').textContent = signoff;
  currentLetter = `${greet[lang]}\n\n${body}\n\n${signoff}`;
  currentLetterUrl = buildShareUrl({ greeting: greet[lang], body, signoff });

  $('#letterOutput').classList.remove('hidden');
  $('#letterOutput').scrollIntoView({ behavior: 'smooth' });
});

$('#copyLetter').onclick = () => copyText(currentLetter);
$('#shareLetter').onclick = () => shareText('A little letter from the heart', `${currentLetter}\n\nOpen your letter: ${currentLetterUrl}`);
$('#editLetter').onclick = () => $('#letter').scrollIntoView({ behavior: 'smooth' });
if ($('#imgLetter')) {
  $('#imgLetter').onclick = () => shareAsImage({
    badge: 'A NOTE FROM THE HEART',
    heading: $('#letterGreeting').textContent,
    body: $('#letterBody').textContent,
    footer: $('#letterSignoff').textContent.replace('\n', ' '),
    theme: 'warm',
    filename: 'love-letter.png'
  });
}

// ---------- Surprise Modal, Theme & Language ----------
function openSurprise() {
  const s = nextFromDeck('surprises', surprises, [$('#surpriseTitle').textContent, $('#surpriseText').textContent]);
  $('#surpriseTitle').textContent = s[0];
  $('#surpriseText').textContent = s[1];
  $('#surpriseModal').classList.remove('hidden');
}
$('#surpriseTop').onclick = openSurprise;
$('#closeModal').onclick = () => $('#surpriseModal').classList.add('hidden');
$('#anotherSurprise').onclick = openSurprise;
if ($('#imgSurprise')) {
  $('#imgSurprise').onclick = () => shareAsImage({
    badge: 'A LITTLE SURPRISE',
    heading: $('#surpriseTitle').textContent,
    body: $('#surpriseText').textContent,
    footer: 'Sent with a little sparkle ✨',
    theme: 'lavender',
    filename: 'surprise-card.png'
  });
}
$('#surpriseModal').addEventListener('click', e => {
  if (e.target === $('#surpriseModal')) $('#surpriseModal').classList.add('hidden');
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#surpriseModal').classList.contains('hidden')) {
    $('#surpriseModal').classList.add('hidden');
  }
});

$('#themeToggle').onclick = () => {
  document.body.classList.toggle('dark');
  const dark = document.body.classList.contains('dark');
  localStorage.setItem('mjn-theme', dark ? 'dark' : 'light');
  $('#themeToggle').textContent = dark ? '☀' : '☾';
};
if (localStorage.getItem('mjn-theme') === 'dark') {
  document.body.classList.add('dark');
  $('#themeToggle').textContent = '☀';
}

$('#language').onchange = e => {
  const l = e.target.value;
  document.body.classList.remove('bn', 'hi');
  if (l !== 'en') document.body.classList.add(l);
  const copy = {
    bn: { navHome: 'হোম', navMood: 'মুড ঠিক করি', navSorry: 'সরি জোন', navShayari: 'শায়েরি', navFun: 'স্মাইল ফ্যাক্টরি', navLetter: 'প্রেমের চিঠি', eyebrow: 'তোমার ভালোবাসার মুড রিপেয়ার স্টেশন', heroTitle: 'ওহ নো!<br>কেউ কি <em>রেগে আছে?</em> 🥺', heroSub: 'একটু সরি, একটু শায়েরি আর অনেকটা ভালোবাসা। চলো, আবার হাসি ফিরিয়ে আনি।', fixMood: 'মুড ঠিক করি ♥', surpriseMe: 'চমকে দাও ✨', heroFoot: 'যারা সম্পর্কটা ঠিক রাখতে চায়, তাদের জন্য।' },
    hi: { navHome: 'होम', navMood: 'मूड ठीक करें', navSorry: 'सॉरी ज़ोन', navShayari: 'शायरी', navFun: 'स्माइल फैक्ट्री', navLetter: 'लव लेटर', eyebrow: 'आपका अपना लव रिपेयर स्टेशन', heroTitle: 'अरे नहीं!<br>कोई <em>नाराज़ है?</em> 🥺', heroSub: 'थोड़ी माफ़ी, थोड़ी शायरी और ढेर सारा प्यार। चलो, फिर से मुस्कान लाते हैं।', fixMood: 'मूड ठीक करें ♥', surpriseMe: 'सरप्राइज़ ✨', heroFoot: 'उन लोगों के लिए जो रिश्ते की परवाह करते हैं।' },
    en: { navHome: 'Home', navMood: 'Mood Fix', navSorry: 'Sorry Zone', navShayari: 'Shayari', navFun: 'Smile Factory', navLetter: 'Love Letter', eyebrow: 'YOUR PERSONAL LOVE REPAIR STATION', heroTitle: 'Oh no!<br>Someone is <em>angry?</em> 🥺', heroSub: "A little sorry, a little shayari, and a whole lot of love. Let's make that smile come back.", fixMood: 'Fix the mood ♥', surpriseMe: 'Surprise me ✨', heroFoot: 'For the ones who care enough to make it right.' }
  };
  $$('[data-i18n]').forEach(el => {
    const k = el.dataset.i18n;
    if (copy[l][k]) el.innerHTML = copy[l][k];
  });
  $('#shayariLanguage').value = l;
  $('#letterLanguage').value = l;
  genPoem();
  localStorage.setItem('mjn-lang', l);
};

const savedLang = localStorage.getItem('mjn-lang');
if (savedLang) {
  $('#language').value = savedLang;
  $('#language').dispatchEvent(new Event('change'));
}

$('#mobileMenu').onclick = () => $('#mainNav').classList.toggle('open');
$$('#mainNav a').forEach(a => a.onclick = () => $('#mainNav').classList.remove('open'));
$('#year').textContent = new Date().getFullYear();

checkSharedLetter();
SoundFX.init();
BgMusic.init();