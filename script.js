/* =========================================================
   EDIT HERE — date and time of the engagement (24h format "HH:MM")
   ========================================================= */
const CONFIG = {
  date: "2026-12-19",
  time: "21:00", // 9:00 PM (countdown uses 24h format)

  // Last day to RSVP (the form closes after the end of this day)
  rsvpDeadline: "2026-12-08",

  // Paste your Google Apps Script "Web app" URL here once the Google Sheet is ready
  sheetUrl: "https://script.google.com/macros/s/AKfycbyyQeuY3WkTtjgjQbXxuaQUSBeyfqUx-2CsrrrqB9W6JMJvBu96VSfXIDWHolshmN4u/exec",
};

/* =========================================================
   ARABIC TRANSLATIONS
   (English text is taken from the page itself)
   ========================================================= */
const AR = {
  title: "فادي و جيسيكا · خطوبة",

  groom: "فادي",
  bride: "جيسيكا",
  openBody: "يتشرّفان بدعوتكم لمشاركتهما فرحة",
  openEvent: "الخطوبة",
  openTime: "الساعة التاسعة مساءً",

  saveTitle: "احفظوا التاريخ",
  saveSub: "ليلة نحتفل فيها بالحب",
  calMonth: "كانون الأول 2026",
  dMon: "إثنين", dTue: "ثلاثاء", dWed: "أربعاء", dThu: "خميس",
  dFri: "جمعة", dSat: "سبت", dSun: "أحد",
  calFoot: "كانون الأول",
  cdDays: "أيام", cdHours: "ساعات", cdMins: "دقائق", cdSecs: "ثوانٍ",
  cdNote: "حتى نحتفل معاً",
  cdAfter: "الليلة هي ليلتنا!",

  locLabel: "الموقع",
  locName: "مطعم ليفانت",
  locPlace: "نادي الجلاء الرياضي · حلب، سوريا",
  mapBtn: "عرض على الخريطة",

  wineSub: "ارفعوا كؤوسكم للحب والفرح والعمر الطويل",

  q1: "«كل قصص الحب جميلة، لكن قصتهما هي المفضّلة لدينا»",
  q2: "«قلبان، وعدٌ واحد، وعمرٌ من الحب»",
  q3: "«وهكذا تبدأ الحكاية»",
  q4: "«حيث يوجد الحب، توجد الحياة»",
  q5: "«الأبد يبدأ الليلة»",
  gateHint: "اضغط للفتح",

  rsvpTitle: "نتمنّى رؤيتكم",
  rsvpHead: "أكّدوا حضوركم",
  rsvpBefore: "يرجى تأكيد الحضور قبل 8 كانون الأول 2026",
  fName: "الاسم",
  fNameError: "يرجى كتابة الاسم",
  fAttend: "هل ستحضرون؟",
  fYes: "نعم، بكل سرور",
  fNo: "أعتذر عن الحضور",
  fSend: "إرسال",
  fSendError: "حدث خطأ، يرجى المحاولة مجدداً.",
  thanksTitle: "شكراً لكم!",
  thanksYes: "ننتظركم لنحتفل معاً.",
  thanksTitle2: "شكراً لكم",
  thanksNo: "سنفتقدكم، شكراً لإعلامنا.",
  rsvpClosed: "انتهت مهلة تأكيد الحضور.",
};

const EN = { title: document.title, cdAfter: "Tonight is the night!" };
document.querySelectorAll("[data-i18n]").forEach((el) => (EN[el.dataset.i18n] = el.innerHTML));

const langBtn = document.getElementById("langBtn");
let lang = "en";

function setLang(l) {
  lang = l;
  const dict = l === "ar" ? AR : EN;
  document.documentElement.lang = l;
  document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const text = dict[el.dataset.i18n];
    if (text != null) el.innerHTML = text;
  });
  document.title = dict.title;
  langBtn.textContent = l === "ar" ? "English" : "العربية";
}

langBtn.addEventListener("click", () => setLang(lang === "ar" ? "en" : "ar"));

// Share the link with ?lang=ar to open it directly in Arabic
if (new URLSearchParams(location.search).get("lang") === "ar") setLang("ar");

const pad = (n) => String(n).padStart(2, "0");
// Show the time as 12h (e.g. "9:00") — "PM" is written next to it in the page
const [h24, min] = CONFIG.time.split(":").map(Number);
document.querySelectorAll("[data-time]").forEach((el) => (el.textContent = `${h24 % 12 || 12}:${pad(min)}`));

/* ---------- Video intro ---------- */
const intro = document.getElementById("intro");
const video = document.getElementById("introVideo");
const song = document.getElementById("song");
const musicBtn = document.getElementById("musicBtn");
let opened = false;

// One tap on the opening screen starts the video and the song together
intro.addEventListener("click", () => {
  if (intro.classList.contains("playing")) return;
  intro.classList.add("playing");
  song.currentTime = 0;
  song.play().catch(() => { musicBtn.classList.add("paused"); startSongOnFirstTouch(); });
  video.play().catch(openInvitation); // if the video can't play, just open the invitation
});

// Browsers block sound until the guest touches the page:
// if the song couldn't start by itself, start it on the first tap / click / key
function startSongOnFirstTouch() {
  const start = (e) => {
    if (e.target.closest && e.target.closest("#musicBtn")) return; // the music button handles itself
    if (song.paused && musicBtn.classList.contains("paused")) {
      song.play().then(() => musicBtn.classList.remove("paused")).catch(() => {});
    }
    ["pointerdown", "touchstart", "keydown"].forEach((t) => document.removeEventListener(t, start));
  };
  ["pointerdown", "touchstart", "keydown"].forEach((t) => document.addEventListener(t, start, { passive: true }));
}

// Let the video play to the very end, then fade into the invitation
video.addEventListener("ended", openInvitation);
video.addEventListener("error", () => { if (intro.classList.contains("playing")) openInvitation(); });

function openInvitation() {
  if (opened) return;
  opened = true;
  intro.classList.add("hide");
  document.body.classList.remove("locked");
  window.scrollTo(0, 0);
  setTimeout(() => document.querySelector(".opening").classList.add("visible"), 400);

  // the song is already playing since the video started — just show the button
  musicBtn.classList.add("show");
  langBtn.classList.add("show");
}

/* ---------- Music button ---------- */
musicBtn.addEventListener("click", () => {
  if (song.paused) {
    song.play();
    musicBtn.classList.remove("paused");
    musicBtn.setAttribute("aria-label", "Pause music");
  } else {
    song.pause();
    musicBtn.classList.add("paused");
    musicBtn.setAttribute("aria-label", "Play music");
  }
});

// Add #open to the URL to skip the video (handy while editing)
if (location.hash === "#open") {
  opened = true;
  intro.classList.add("hide");
  document.body.classList.remove("locked");
  musicBtn.classList.add("show", "paused");
  langBtn.classList.add("show");
  document.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));
}

/* ---------- Scroll reveal ---------- */
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.2 }
);
document.querySelectorAll(".reveal").forEach((el) => {
  if (!el.classList.contains("opening")) observer.observe(el);
});

/* ---------- Countdown ---------- */
const target = new Date(`${CONFIG.date}T${CONFIG.time}:00`).getTime();
const cd = {
  d: document.getElementById("cd-days"),
  h: document.getElementById("cd-hours"),
  m: document.getElementById("cd-mins"),
  s: document.getElementById("cd-secs"),
};
const cdNote = document.getElementById("cd-note");

function tick() {
  const diff = target - Date.now();
  if (diff <= 0) {
    cd.d.textContent = cd.h.textContent = cd.m.textContent = cd.s.textContent = "00";
    if (cdNote.dataset.i18n !== "cdAfter") {
      cdNote.dataset.i18n = "cdAfter";
      cdNote.innerHTML = (lang === "ar" ? AR : EN).cdAfter;
    }
    return;
  }
  cd.d.textContent = pad(Math.floor(diff / 86400000));
  cd.h.textContent = pad(Math.floor((diff / 3600000) % 24));
  cd.m.textContent = pad(Math.floor((diff / 60000) % 60));
  cd.s.textContent = pad(Math.floor((diff / 1000) % 60));
}
tick();
setInterval(tick, 1000);

/* ---------- Love quotes carousel ---------- */
const quotes = [...document.querySelectorAll("#quotes blockquote")];
const dotsWrap = document.getElementById("quote-dots");
let qi = 0;
let qTimer;

quotes.forEach((_, i) => {
  const b = document.createElement("button");
  b.setAttribute("aria-label", `Quote ${i + 1}`);
  if (i === 0) b.classList.add("active");
  b.addEventListener("click", () => { showQuote(i); restartQuotes(); });
  dotsWrap.appendChild(b);
});
const dots = [...dotsWrap.children];

function showQuote(i) {
  quotes[qi].classList.remove("active");
  dots[qi].classList.remove("active");
  qi = i;
  quotes[qi].classList.add("active");
  dots[qi].classList.add("active");
}
function restartQuotes() {
  clearInterval(qTimer);
  qTimer = setInterval(() => showQuote((qi + 1) % quotes.length), 4500);
}
restartQuotes();

/* ---------- RSVP ---------- */
const rsvpCard = document.getElementById("rsvp");
const form = document.getElementById("rsvpForm");
const nameInput = document.getElementById("fName");
const sendBtn = document.getElementById("fSend");

// Close the form after the deadline day
if (Date.now() > new Date(`${CONFIG.rsvpDeadline}T23:59:59`).getTime()) {
  rsvpCard.classList.add("state-closed");
}

nameInput.addEventListener("input", () => rsvpCard.classList.remove("err-name"));

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  rsvpCard.classList.remove("err-name", "err-send");

  const name = nameInput.value.trim();
  if (!name) {
    rsvpCard.classList.add("err-name");
    nameInput.focus();
    return;
  }
  const attending = form.attending.value;

  sendBtn.disabled = true;
  try {
    if (CONFIG.sheetUrl) {
      const data = new URLSearchParams();
      data.append("name", name);
      data.append("attending", attending === "yes" ? "Yes" : "No");
      data.append("date", new Date().toISOString());
      await fetch(CONFIG.sheetUrl, { method: "POST", mode: "no-cors", body: data });
    }
    rsvpCard.classList.add(attending === "yes" ? "state-yes" : "state-no");
  } catch {
    rsvpCard.classList.add("err-send");
  } finally {
    sendBtn.disabled = false;
  }
});
