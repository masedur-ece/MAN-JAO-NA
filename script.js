// ---------- Sound effects (generated in-browser; no audio files required) ----------
const SoundFX = (() => {
  let ctx = null;
  let enabled = localStorage.getItem("mjn-sound") !== "off";
  let lastUiSound = 0;
  let masterVolume = Number(localStorage.getItem("mjn-volume") || 1);

  function audioContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function tone(
    freq,
    start,
    duration,
    type = "sine",
    volume = 0.045,
    endFreq = null,
  ) {
    const c = audioContext();
    if (!c || !enabled) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime + start);
    if (endFreq)
      osc.frequency.exponentialRampToValueAtTime(
        endFreq,
        c.currentTime + start + duration,
      );
    gain.gain.setValueAtTime(0.0001, c.currentTime + start);
    gain.gain.exponentialRampToValueAtTime(
      Math.min(volume * masterVolume, 0.18),
      c.currentTime + start + 0.015,
    );
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(c.currentTime + start);
    osc.stop(c.currentTime + start + duration + 0.03);
  }

  function play(name = "click") {
    if (!enabled) return;
    if (name === "click") {
      tone(620, 0, 0.065, "sine", 0.025, 760);
    } else if (name === "pop") {
      tone(480, 0, 0.09, "sine", 0.035, 900);
      tone(760, 0.045, 0.1, "sine", 0.022, 1100);
    } else if (name === "sparkle") {
      [880, 1175, 1480].forEach((f, i) =>
        tone(f, i * 0.075, 0.22, "sine", 0.028),
      );
    } else if (name === "success") {
      [523.25, 659.25, 783.99].forEach((f, i) =>
        tone(f, i * 0.11, 0.28, "sine", 0.04),
      );
    } else if (name === "hug") {
      [392, 493.88, 587.33, 783.99].forEach((f, i) =>
        tone(f, i * 0.13, 0.42, "sine", 0.035),
      );
    } else if (name === "letter") {
      [659.25, 783.99, 987.77, 1174.66].forEach((f, i) =>
        tone(f, i * 0.09, 0.32, "triangle", 0.03),
      );
    } else if (name === "mood-angry") {
      // A calm, descending phrase: softens the mood rather than amplifying it.
      [659.25, 587.33, 523.25].forEach((f, i) =>
        tone(f, i * 0.13, 0.24, "sine", 0.022),
      );
    } else if (name === "mood-sad") {
      // Gentle, warm minor-colour notes.
      [392, 466.16, 587.33].forEach((f, i) =>
        tone(f, i * 0.17, 0.48, "triangle", 0.018),
      );
    } else if (name === "mood-ignored") {
      // A tiny curious two-note question.
      tone(587.33, 0, 0.18, "sine", 0.022);
      tone(493.88, 0.16, 0.28, "sine", 0.018);
    } else if (name === "mood-missing") {
      // A dreamy, spacious night-time chime.
      [523.25, 659.25, 783.99].forEach((f, i) =>
        tone(f, i * 0.22, 0.58, "sine", 0.018),
      );
    } else if (name === "mood-dramatic") {
      // Playful little boing.
      tone(330, 0, 0.16, "triangle", 0.025, 660);
      tone(660, 0.12, 0.12, "sine", 0.018, 880);
    } else if (name === "mood-smile") {
      // Bright, happy sparkle.
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        tone(f, i * 0.085, 0.25, "sine", 0.022),
      );
    }
  }

  function setVolume(value) {
    masterVolume = Math.max(0, Math.min(1.5, Number(value)));
    localStorage.setItem("mjn-volume", String(masterVolume));
  }

  function setEnabled(value) {
    enabled = value;
    localStorage.setItem("mjn-sound", enabled ? "on" : "off");
    updateButton();
    if (enabled) play("success");
  }

  function updateButton() {
    const button = document.querySelector("#soundToggle");
    if (button) {
      button.textContent = enabled ? "🔊" : "🔇";
      button.title = enabled ? "Sound effects on" : "Sound effects off";
      button.setAttribute("aria-label", button.title);
      button.classList.toggle("sound-off", !enabled);
    }
  }

  function init() {
    updateButton();
    const toggle = document.querySelector("#soundToggle");
    if (toggle) toggle.addEventListener("click", () => setEnabled(!enabled));

    // Gentle click sound for interactive controls; rate-limited to avoid noisy rapid taps.
    document.addEventListener("click", (event) => {
      const target = event.target.closest(
        "button, .mood-option, .chip, .playlist-list a, .reel-card, nav a",
      );
      if (!target || target.id === "soundToggle") return;
      const now = Date.now();
      if (now - lastUiSound > 75) {
        lastUiSound = now;
        play("click");
      }
    });

    document
      .querySelector("#surpriseTop")
      ?.addEventListener("click", () => play("sparkle"));
    document
      .querySelector("#anotherSurprise")
      ?.addEventListener("click", () => play("sparkle"));
    document
      .querySelector("#sendHug")
      ?.addEventListener("click", () => play("hug"));
    document
      .querySelector("#letterForm")
      ?.addEventListener("submit", () => play("letter"));
    document
      .querySelector("#generateSorry")
      ?.addEventListener("click", () => play("pop"));
    document
      .querySelector("#newPoem")
      ?.addEventListener("click", () => play("sparkle"));
  }

  return { init, play, setEnabled, setVolume };
})();

const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
// CONTENT EDITING: Add/change apology sentences under heartfelt, cute, funny, romantic or short.
const sorryBank = {
  heartfelt: [
    "I know I messed up, and I'm genuinely sorry. I don't want to win an argument; I want to understand you and make things better. ❤️",
    "You deserved more patience from me. I'm listening, I'm learning, and I'm sorry for the way I made you feel.",
    "I can't undo what happened, but I can own my part and do better. Whenever you're ready, I'd really like to talk.",
    "Your feelings matter to me. I should have listened instead of reacting. I'm sorry.",
  ],
  cute: [
    "Can we press the tiny reset button? 🥺 I owe you a proper apology and maybe one very long hug.",
    "Official announcement: I was being a certified silly goose. I'm sorry, favourite human. 🪿💗",
    "I brought no excuses, only a soft heart and a very sincere sorry. Can we talk?",
    "My brain chose drama when it should have chosen kindness. I'm sorry, you lovely human.",
  ],
  funny: [
    "I would like to formally apologise for my recent behaviour. My common sense was apparently on airplane mode. 😭",
    "Breaking news: local human admits they were wrong. More at 9. I'm sorry, okay?",
    "I have reviewed the evidence and the court finds me guilty of being a goof. Sorry!",
    "Can I interest you in one apology, two snacks and zero arguments? Only if you're ready. 😂",
  ],
  romantic: [
    "Even on difficult days, I want to treat your heart gently. I'm sorry I didn't do that today. ❤️",
    "You're not someone I want to fight against. You're someone I want to understand, grow with and care for.",
    "If my words felt like thorns, I'm sorry. You deserve softness, honesty and respect.",
    "I care about us more than being right. I'm sorry, and I'm ready to listen.",
  ],
  short: [
    "I'm sorry. I hear you, and I want to make this right. ❤️",
    "I was wrong. No excuses. Can we talk when you're ready?",
    "Your feelings matter. I'm sorry I hurt you.",
    "I care about you. I'm sorry. 🥺",
  ],
};
// CONTENT EDITING: Poems are grouped by language (en/hi/bn), then mood category. Use <br> for line breaks.
const poems = {
  en: {
    romantic: [
      "If I could wrap a smile in a note,<br>I'd send a thousand, just to help you float.<br>No perfect words, no grand display,<br>Just hoping we find our way today. 💗",
      "You are the calm in my noisy day,<br>The little sunshine that finds its way.<br>In all the things I forget to say,<br>You matter to me, every day.",
    ],
    sorry: [
      "No perfect line, no grand excuse,<br>Just a heart that wants to make things smooth.<br>I'll listen more, let pride depart,<br>And meet you gently, heart to heart. ❤️",
      "I may not get each moment right,<br>But I can choose to make things right.<br>When you're ready, we'll talk it through,<br>With honest words and care for you.",
    ],
    funny: [
      "Roses are red, my timing is late,<br>I brought an apology and a snack to the gate. 🍪",
      "My ego took a little flight,<br>It has returned. We can talk tonight? 😂",
    ],
    sad: [
      "Some days are cloudy, some words go wrong,<br>Still kindness can help us both grow strong.<br>Take all the time you need to do,<br>I'll keep a little care for you.",
    ],
  },
  hi: {
    romantic: [
      "तेरी हँसी से दिन सँवर जाता है,<br>तेरा साथ हर पल निखर जाता है।<br>लफ़्ज़ कम पड़ जाएँ तो क्या,<br>दिल हर बार तुझे ही चाहता है। ❤️",
      "नाराज़गी भी अपनी जगह प्यारी है,<br>बस तेरी मुस्कान सबसे न्यारी है।",
    ],
    sorry: [
      "गलती हुई, ये मानता हूँ,<br>तेरी हर बात अब जानता हूँ।<br>जब मन हो तब बात करेंगे,<br>मिलकर हर उलझन सुलझाएँगे। ❤️",
    ],
    funny: ["गुस्सा थोड़ा कम कर दो यार,<br>सॉरी के साथ लाया हूँ प्यार। 😂"],
    sad: ["खामोशी को थोड़ा वक्त दे दो,<br>दिल की बात कहने की जगह दे दो।"],
  },
  bn: {
    romantic: [
      "তোমার হাসি সকালবেলার রোদ,<br>তোমার কথায় কমে মনের অবসাদ।<br>হাজার কথার ভিড়ে শুধু এইটুকু চাই,<br>তোমার পাশে একটু জায়গা যেন পাই। ❤️",
      "অভিমান থাক, তবু হাতটা রেখো হাতে,<br>ভালো থাকি দুজন, একসাথে পথ চলাতে।",
    ],
    sorry: [
      "ভুল করেছি, সেটা আজ মানছি,<br>তোমার কথাগুলো মন দিয়ে শুনছি।<br>সময় নাও, তাড়া দেব না আর,<br>মন থেকে বলছি—দুঃখিত এবার। ❤️",
    ],
    funny: ["রাগটা একটু কমাও প্লিজ,<br>সরি বলছি—নেই কোনো ফ্রিজ! 😂"],
    sad: ["মন খারাপের মেঘ কেটে যাক,<br>একটু হাসি ফিরে আসুক।"],
  },
};
// CONTENT EDITING: Each mood has [emoji, heading, advice text].
const moodTips = {
  angry: [
    "🫶",
    "Let's lower the temperature.",
    "A sincere apology works better than a hundred excuses. Start gently, listen properly, and give them room to feel heard.",
  ],
  sad: [
    "🌷",
    "A softer moment might help.",
    "Try a kind message without demanding a reply. Let them know they're not alone, and ask what support would feel good.",
  ],
  ignored: [
    "📨",
    "One calm message. Then space.",
    "Send something warm and clear, then let them choose when to respond. Repeated messages can feel like pressure.",
  ],
  missing: [
    "🌙",
    "Send a little piece of you.",
    "Share a favourite memory, a song or a voice note. Small, thoughtful gestures can make distance feel gentler.",
  ],
  dramatic: [
    "🎭",
    "A little humour, if it feels right.",
    "A gentle joke can lighten the mood when both people are ready. Make sure the joke doesn't dismiss what anyone is feeling.",
  ],
  smile: [
    "💗",
    "No occasion needed for kindness.",
    "Send a compliment, share a song or remind them of a small thing you love about them.",
  ],
};
const tipsExtra = [
  "Try asking: “Would you like me to listen, help, or give you a little space?”",
  "A specific apology feels more meaningful than a generic one.",
  "A small thoughtful gesture can say more than a long paragraph.",
  "Don't rush the repair. Understanding takes the time it takes.",
];
let selectedMood = "angry",
  poemCategory = "romantic",
  poemIndex = 0,
  currentLetter = "";
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast("Copied with love! 💗");
  } catch {
    const x = document.createElement("textarea");
    x.value = text;
    document.body.append(x);
    x.select();
    document.execCommand("copy");
    x.remove();
    toast("Copied with love! 💗");
  }
}
async function shareText(title, text) {
  if (navigator.share) {
    try {
      await navigator.share({ title, text });
    } catch (e) {}
  } else copyText(text);
}
// MOOD PAGE: Mood choices, advice text and their sound effects.
if ($("#moodOptions")) {
  function updateMood() {
    const d = moodTips[selectedMood];
    $("#resultIcon").textContent = d[0];
    $("#resultTitle").textContent = d[1];
    $("#resultText").textContent = d[2];
  }
  $$(".mood-option").forEach((b) =>
    b.addEventListener("click", () => {
      $$(".mood-option").forEach((x) => x.classList.remove("selected"));
      b.classList.add("selected");
      selectedMood = b.dataset.mood;
      updateMood();
      SoundFX.play("mood-" + selectedMood);
    }),
  );
  $("#newMoodTip").addEventListener("click", () => {
    $("#resultText").textContent =
      tipsExtra[Math.floor(Math.random() * tipsExtra.length)];
    SoundFX.play("sparkle");
  });
}
// SORRY PAGE: Add or edit apology lines in the sorryBank object above.
if ($("#sorryTone")) {
  function genSorry() {
    const arr = sorryBank[$("#sorryTone").value];
    $("#sorryMessage").textContent =
      arr[Math.floor(Math.random() * arr.length)];
  }
  $("#generateSorry").onclick = genSorry;
  $("#nextSorry").onclick = genSorry;
  $("#copySorry").onclick = () => copyText($("#sorryMessage").textContent);
  $("#shareSorry").onclick = () =>
    shareText("A little apology", $("#sorryMessage").textContent);
}
// SHAYARI PAGE: Poetry content is stored in the poems object above.
if ($("#shayariCategories")) {
  function genPoem() {
    const lang = $("#shayariLanguage").value;
    const arr = (poems[lang] || poems.en)[poemCategory] || poems[lang].romantic;
    poemIndex = (poemIndex + 1) % arr.length;
    $("#poemText").innerHTML = arr[poemIndex];
    $("#poemAuthor").textContent =
      lang === "bn"
        ? "— ভালোবাসার ছোট্ট চিঠি"
        : lang === "hi"
          ? "— दिल से"
          : "— A little love note";
  }
  $$("#shayariCategories .chip").forEach(
    (b) =>
      (b.onclick = () => {
        $$("#shayariCategories .chip").forEach((x) =>
          x.classList.remove("active"),
        );
        b.classList.add("active");
        poemCategory = b.dataset.category;
        poemIndex = -1;
        genPoem();
      }),
  );
  $("#shayariLanguage").onchange = () => {
    poemIndex = -1;
    genPoem();
  };
  $("#newPoem").onclick = genPoem;
  $("#copyPoem").onclick = () => copyText($("#poemText").innerText);
}
const jokes = [
  "Relationship status: waiting for the other person to say “I'm not angry” in a tone that means it.",
  "We said we'd watch one episode. Now it's 2:47 AM and we're emotionally invested in fictional people.",
  "Couple maths: “I'm fine” × 100 = please ask me what's wrong (gently).",
  "Love is sharing your fries. True love is giving the last one without being asked.",
  "Our biggest adventure? Deciding what to eat for 45 minutes.",
];
const compliments = [
  "You make ordinary days feel like the best part of a movie.",
  "Your smile deserves its own little fan club.",
  "You have a way of making people feel seen. That's rare and lovely.",
  "The world feels a little kinder with you in it.",
  "You are someone's favourite kind of wonderful.",
];
// SMILE FACTORY PAGE: Edit the joke and compliment arrays to customise these cards.
if ($("#newJoke")) {
  $("#newJoke").onclick = () =>
    ($("#jokeText").textContent =
      jokes[Math.floor(Math.random() * jokes.length)]);
  $("#newCompliment").onclick = () =>
    ($("#complimentText").textContent =
      compliments[Math.floor(Math.random() * compliments.length)]);
  $("#sendHug").onclick = () => {
    const h = $("#hugEmoji");
    h.textContent = "🤗";
    h.classList.remove("hug-pop");
    void h.offsetWidth;
    h.classList.add("hug-pop");
    $("#hugText").textContent =
      "HUG DELIVERED! A little warmth is on its way. 💗";
    for (let i = 0; i < 12; i++) {
      const s = document.createElement("span");
      s.textContent = ["♥", "♡", "✦"][i % 3];
      s.className = "burst";
      s.style.left = 20 + Math.random() * 60 + "%";
      s.style.top = 20 + Math.random() * 60 + "%";
      $("#hugEmoji").parentElement.append(s);
      setTimeout(() => s.remove(), 1100);
    }
  };
}
// CONTENT EDITING: Letter templates are grouped by language and letter tone.
const letterTemplates = {
  en: {
    heartfelt:
      "I know things aren't always perfect, but I care about us and I want us to keep understanding each other. You matter to me more than winning an argument. Thank you for being you.",
    romantic:
      "If I could make one wish, it would be for more little moments with you — more laughter, more honest talks, and more memories. You make my world feel warmer.",
    cute: "Just a tiny reminder that you're ridiculously special to me. I hope this note makes your day a little softer. Sending you the biggest virtual hug!",
    funny:
      "I have prepared this very official document to confirm that you are a top-tier human and I am lucky to know you. Please accept one (1) imaginary cupcake. 🧁",
    sorry:
      "I'm sorry for my part in what happened. I want to understand how it felt for you, take responsibility and do better. No pressure to reply before you're ready.",
  },
  hi: {
    heartfelt:
      "हर दिन सब कुछ परफेक्ट नहीं होता, लेकिन मैं चाहता हूँ कि हम एक-दूसरे को समझते रहें। तुम्हारी भावनाएँ मेरे लिए मायने रखती हैं।",
    romantic:
      "तुम्हारे साथ बिताए छोटे-छोटे पल मेरे लिए बहुत खास हैं। तुम्हारी मुस्कान मेरे दिन को खूबसूरत बना देती है।",
    cute: "बस इतना याद दिलाना था कि तुम बहुत खास हो। तुम्हारे लिए ढेर सारा प्यार और एक बड़ी सी झप्पी! 🤗",
    funny:
      "यह आधिकारिक सूचना है कि तुम बहुत प्यारे इंसान हो और तुम्हें परेशान करना मेरा शौक़ है। 😂",
    sorry:
      "जो हुआ उसमें मेरी गलती के लिए माफ़ी चाहता हूँ। मैं तुम्हारी बात समझना और आगे बेहतर करना चाहता हूँ।",
  },
  bn: {
    heartfelt:
      "সব দিন সবকিছু নিখুঁত হয় না, তবু আমি চাই আমরা একে অপরকে বুঝতে শিখি। তোমার অনুভূতিগুলো আমার কাছে সত্যিই গুরুত্বপূর্ণ।",
    romantic:
      "তোমার সঙ্গে কাটানো ছোট ছোট মুহূর্তগুলোই আমার কাছে অনেক বড়। তোমার হাসিতে আমার দিনটা সুন্দর হয়ে যায়।",
    cute: "শুধু মনে করিয়ে দিতে চাই, তুমি ভীষণ স্পেশাল। তোমার জন্য একরাশ ভালোবাসা আর একটা ভার্চুয়াল আলিঙ্গন! 🤗",
    funny:
      "এটি একটি সরকারি ঘোষণা—তুমি ভীষণ মিষ্টি একজন মানুষ, আর তোমাকে বিরক্ত করা আমার প্রিয় কাজ! 😂",
    sorry:
      "যা হয়েছে, তাতে আমার ভুলের জন্য আমি সত্যিই দুঃখিত। তোমার কথা বুঝতে চাই এবং ভবিষ্যতে আরও ভালো করতে চাই।",
  },
};
// LOVE LETTER PAGE: Change the letter wording in letterTemplates above.
if ($("#letterForm")) {
  $("#letterForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const lang = $("#letterLanguage").value,
      tone = $("#letterTone").value,
      to =
        $("#recipientName").value.trim() ||
        {
          bn: "আমার প্রিয় মানুষ",
          hi: "मेरे प्यारे इंसान",
          en: "my favourite human",
        }[lang],
      from = $("#senderName").value.trim(),
      extra = $("#letterExtra").value.trim();
    const greet = {
      en: `Hey, ${to}...`,
      hi: `प्रिय ${to}...`,
      bn: `প্রিয় ${to}...`,
    };
    const base = letterTemplates[lang][tone];
    currentLetter = `${greet[lang]}\\n\\n${base}${extra ? "\\n\\n" + extra : ""}\\n\\n${lang === "bn" ? "অনেক ভালোবাসা," : lang === "hi" ? "ढेर सारा प्यार," : "With lots of love,"}\\n${from || "Someone who cares about you"} ♥`;
    $("#letterGreeting").textContent = greet[lang];
    $("#letterBody").textContent = base + (extra ? "\\n\\n" + extra : "");
    $("#letterSignoff").textContent =
      (lang === "bn"
        ? "অনেক ভালোবাসা,"
        : lang === "hi"
          ? "ढेर सारा प्यार,"
          : "With lots of love,") +
      "\\n" +
      (from || "Someone who cares about you") +
      " ♥";
    $("#letterOutput").classList.remove("hidden");
    $("#letterOutput").scrollIntoView({ behavior: "smooth" });
  });
  $("#copyLetter").onclick = () => copyText(currentLetter);
  $("#shareLetter").onclick = () =>
    shareText("A little letter from the heart", currentLetter);
  $("#editLetter").onclick = () =>
    $("#letter").scrollIntoView({ behavior: "smooth" });
}
// CONTENT EDITING: Add pairs of [popup heading, popup message] here.
const surprises = [
  [
    "You are someone's favourite notification.",
    "Don't forget to tell them that, too. 💗",
  ],
  [
    "A tiny reminder:",
    "Being understood is lovely. Understanding someone is love, too.",
  ],
  ["Plot twist!", "The best love story includes two people who keep learning."],
  ["Today's mission:", "Send one genuine compliment. No occasion required."],
  [
    "A little truth:",
    "You don't have to fix everything in one conversation. Start with kindness.",
  ],
];
// SURPRISE POPUP: Edit the surprise messages in the surprises array above.
function openSurprise() {
  const s = surprises[Math.floor(Math.random() * surprises.length)];
  $("#surpriseTitle").textContent = s[0];
  $("#surpriseText").textContent = s[1];
  $("#surpriseModal").classList.remove("hidden");
}
if ($("#surpriseTop")) $("#surpriseTop").onclick = openSurprise;
if ($("#closeModal"))
  $("#closeModal").onclick = () => $("#surpriseModal").classList.add("hidden");
if ($("#anotherSurprise")) $("#anotherSurprise").onclick = openSurprise;
$("#surpriseModal")?.addEventListener("click", (e) => {
  if (e.target === $("#surpriseModal"))
    $("#surpriseModal").classList.add("hidden");
});
// THEME SETTING: The selected theme is saved and reused on every page.
if ($("#themeToggle")) {
  $("#themeToggle").onclick = () => {
    document.body.classList.toggle("dark");
    const dark = document.body.classList.contains("dark");
    localStorage.setItem("mjn-theme", dark ? "dark" : "light");
    $("#themeToggle").textContent = dark ? "☀" : "☾";
  };
  if (localStorage.getItem("mjn-theme") === "dark") {
    document.body.classList.add("dark");
    $("#themeToggle").textContent = "☀";
  }
}
// LANGUAGE SETTING: Homepage hero translations are defined in this block.
if ($("#language")) {
  $("#language").onchange = (e) => {
    const l = e.target.value;
    document.body.classList.remove("bn", "hi");
    if (l !== "en") document.body.classList.add(l);
    const copy = {
      bn: {
        navHome: "হোম",
        navMood: "মুড ঠিক করি",
        navSorry: "সরি জোন",
        navShayari: "শায়েরি",
        navFun: "স্মাইল ফ্যাক্টরি",
        navLetter: "প্রেমের চিঠি",
        navMusic: "গান", navReels: "রিল থেরাপি", navOpenWhen: "যখন খুলবে",
        eyebrow: "তোমার ভালোবাসার মুড রিপেয়ার স্টেশন",
        heroTitle: "ওহ নো!<br>কেউ কি <em>রেগে আছে?</em> 🥺",
        heroSub:
          "একটু সরি, একটু শায়েরি আর অনেকটা ভালোবাসা। চলো, আবার হাসি ফিরিয়ে আনি।",
        fixMood: "মুড ঠিক করি ♥",
        surpriseMe: "চমকে দাও ✨",
        heroFoot: "যারা সম্পর্কটা ঠিক রাখতে চায়, তাদের জন্য।",
      },
      hi: {
        navHome: "होम",
        navMood: "मूड ठीक करें",
        navSorry: "सॉरी ज़ोन",
        navShayari: "शायरी",
        navFun: "स्माइल फैक्ट्री",
        navLetter: "लव लेटर",
        navMusic: "संगीत", navReels: "रील थेरेपी", navOpenWhen: "जब खोलना हो",
        eyebrow: "आपका अपना लव रिपेयर स्टेशन",
        heroTitle: "अरे नहीं!<br>कोई <em>नाराज़ है?</em> 🥺",
        heroSub:
          "थोड़ी माफ़ी, थोड़ी शायरी और ढेर सारा प्यार। चलो, फिर से मुस्कान लाते हैं।",
        fixMood: "मूड ठीक करें ♥",
        surpriseMe: "सरप्राइज़ ✨",
        heroFoot: "उन लोगों के लिए जो रिश्ते की परवाह करते हैं।",
      },
      en: {
        navHome: "Home",
        navMood: "Mood Fix",
        navSorry: "Sorry Zone",
        navShayari: "Shayari",
        navFun: "Smile Factory",
        navLetter: "Love Letter",
        navMusic: "Music", navReels: "Reel Therapy", navOpenWhen: "Open When",
        eyebrow: "YOUR PERSONAL LOVE REPAIR STATION",
        heroTitle: "Oh no!<br>Someone is <em>angry?</em> 🥺",
        heroSub:
          "A little sorry, a little shayari, and a whole lot of love. Let’s make that smile come back.",
        fixMood: "Fix the mood ♥",
        surpriseMe: "Surprise me ✨",
        heroFoot: "For the ones who care enough to make it right.",
      },
    };
    $$("[data-i18n]").forEach((el) => {
      const k = el.dataset.i18n;
      if (copy[l][k]) el.innerHTML = copy[l][k];
    });
    localStorage.setItem("mjn-lang", l);
  };
  const savedLang = localStorage.getItem("mjn-lang");
  if (savedLang && $("#language")) {
    $("#language").value = savedLang;
    $("#language").dispatchEvent(new Event("change"));
  }
}
// SHARED HEADER/FOOTER: active navigation, mobile menu and copyright year.
const currentPage = (location.pathname.split("/").pop() || "index.html").toLowerCase();
$$("#mainNav a").forEach((a) => {
  if (a.getAttribute("href")?.toLowerCase() === currentPage) {
    a.classList.add("active");
    a.setAttribute("aria-current", "page");
  }
});
document.addEventListener("click", (event) => {
  if ($("#mainNav")?.classList.contains("open") &&
      !event.target.closest("#mainNav, #mobileMenu")) $("#mainNav").classList.remove("open");
});
const volumeControl = $("#soundVolume");
if (volumeControl) {
  volumeControl.value = String(Number(localStorage.getItem("mjn-volume") || 1));
  volumeControl.addEventListener("input", e => SoundFX.setVolume(e.target.value));
}
if ($("#mobileMenu"))
  $("#mobileMenu").onclick = () => $("#mainNav").classList.toggle("open");
$$("#mainNav a").forEach(
  (a) => (a.onclick = () => $("#mainNav").classList.remove("open")),
);
if ($("#year")) $("#year").textContent = new Date().getFullYear();

SoundFX.init();

$("#printLetter")?.addEventListener("click", () => window.print());
