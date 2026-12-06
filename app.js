/* Art of Living — course registration
   All data lives in this file. Replace COURSES and SESSIONS with your real schedule. */

// Paste your Google Apps Script Web app URL here (see google-apps-script/Code.gs for setup).
// While it's empty, registrations are only saved in this browser, for testing.
const SHEET_ENDPOINT = "https://script.google.com/macros/s/AKfycbzRxwW78K38AypiLXUiyda7436suL-GI2QHhVjG15C9Dfptm4RHwonkGd0hutTCIIFs-Q/exec";

const CURRENCY = { symbol: "$", locale: "en-US" };

const GLYPHS = {
  breath: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M3 9h11a3 3 0 1 0-3-3"/><path d="M3 14h15a3 3 0 1 1-3 3"/><path d="M3 19h6"/></svg>',
  mind:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7" opacity=".55"/><circle cx="12" cy="12" r="10.5" opacity=".25"/></svg>',
  silence:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
  yoga:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="4.5" r="1.8"/><path d="M12 7.5v6"/><path d="M5 10l7 2 7-2"/><path d="M6 20c2-3 4-4.5 6-6.5 2 2 4 3.5 6 6.5"/></svg>',
};

const COURSES = [
  {
    id: "part1",
    name: "Art of Living Part 1",
    desc: "Learn SKY Breath Meditation, a rhythmic breathing practice for calm and steady energy.",
    days: "3 days",
    hours: "2.5 hrs a day",
    fee: 249,
    glyph: "breath",
  },
  {
    id: "sahaj",
    name: "Sahaj Samadhi Meditation",
    desc: "A simple, effortless mantra-based meditation you can practise anywhere.",
    days: "3 days",
    hours: "2 hrs a day",
    fee: 199,
    glyph: "mind",
  },
  {
    id: "part2",
    name: "Silence Retreat",
    desc: "Deepen your practice with guided meditation and silence. For those who've completed Part 1.",
    days: "3 days",
    hours: "Residential",
    fee: 390,
    glyph: "silence",
    requiresPart1: true,
  },
  {
    id: "yoga",
    name: "Sri Sri Yoga Foundation",
    desc: "Gentle postures, breathing and relaxation, taught at a pace that suits beginners.",
    days: "4 days",
    hours: "1.5 hrs a day",
    fee: 149,
    glyph: "yoga",
  },
];

// Sessions are generated relative to today so the demo always shows upcoming dates.
function daysFromNow(n) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return d;
}

const SESSIONS = [
  { id: "p1-a", course: "part1", start: 6,  span: 3, time: "6:30 – 9:00 pm", format: "online",    place: "Live on Zoom",                     teacher: "Anjali Mehta",  seats: 14 },
  { id: "p1-b", course: "part1", start: 13, span: 3, time: "9:00 – 11:30 am", format: "in-person", place: "Downtown Centre, 22 Lotus Street", teacher: "Daniel Okafor", seats: 3 },
  { id: "p1-c", course: "part1", start: 20, span: 3, time: "7:00 – 9:30 am", format: "online",    place: "Live on Zoom",                     teacher: "Priya Raman",   seats: 22 },
  { id: "p1-d", course: "part1", start: 27, span: 3, time: "6:00 – 8:30 pm", format: "in-person", place: "Riverside Studio, 8 Mill Lane",    teacher: "Anjali Mehta",  seats: 0 },

  { id: "ss-a", course: "sahaj", start: 9,  span: 3, time: "7:00 – 9:00 pm", format: "online",    place: "Live on Zoom",                     teacher: "Marco Bellini", seats: 18 },
  { id: "ss-b", course: "sahaj", start: 23, span: 3, time: "10:00 am – 12:00 pm", format: "in-person", place: "Downtown Centre, 22 Lotus Street", teacher: "Priya Raman", seats: 6 },

  { id: "p2-a", course: "part2", start: 16, span: 3, time: "Fri 4 pm – Sun 3 pm", format: "in-person", place: "Hillside Retreat Centre",       teacher: "Daniel Okafor", seats: 9 },
  { id: "p2-b", course: "part2", start: 44, span: 3, time: "Fri 4 pm – Sun 3 pm", format: "in-person", place: "Hillside Retreat Centre",       teacher: "Marco Bellini", seats: 25 },

  { id: "yg-a", course: "yoga",  start: 4,  span: 4, time: "7:00 – 8:30 am", format: "online",    place: "Live on Zoom",                     teacher: "Sara Lindqvist", seats: 11 },
  { id: "yg-b", course: "yoga",  start: 11, span: 4, time: "5:30 – 7:00 pm", format: "in-person", place: "Riverside Studio, 8 Mill Lane",    teacher: "Sara Lindqvist", seats: 2 },
].map((s) => ({ ...s, startDate: daysFromNow(s.start), endDate: daysFromNow(s.start + s.span - 1) }));

/* ---------- Helpers ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const fmtMoney = (n) => new Intl.NumberFormat(CURRENCY.locale, { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n).replace("$", CURRENCY.symbol);
const fmtDay = (d) => d.toLocaleDateString(undefined, { day: "numeric" });
const fmtMon = (d) => d.toLocaleDateString(undefined, { month: "short" });
const fmtRange = (a, b) => {
  const opts = { weekday: "short", day: "numeric", month: "short" };
  return `${a.toLocaleDateString(undefined, opts)} to ${b.toLocaleDateString(undefined, opts)}`;
};

/* ---------- State ---------- */
const state = { course: null, session: null, filter: "all" };

/* ---------- Render courses ---------- */
function renderCourses() {
  $("#course-list").innerHTML = COURSES.map((c) => `
    <label class="course">
      <input type="radio" name="course" value="${c.id}" />
      <span class="course-body">
        <span class="course-glyph" aria-hidden="true">${GLYPHS[c.glyph]}</span>
        <span class="course-name">${c.name}</span>
        <span class="course-desc">${c.desc}</span>
        <span class="course-meta"><span>${c.days}</span><span>${c.hours}</span><span>${fmtMoney(c.fee)}</span></span>
      </span>
    </label>`).join("");
}

/* ---------- Render sessions ---------- */
function renderSessions() {
  const list = $("#session-list");
  if (!state.course) {
    list.innerHTML = '<p class="empty-note">Choose a course above to see its upcoming sessions.</p>';
    return;
  }
  const sessions = SESSIONS.filter((s) => s.course === state.course && (state.filter === "all" || s.format === state.filter));
  if (!sessions.length) {
    const other = state.filter === "online" ? "in person" : "online";
    list.innerHTML = `<p class="empty-note">No ${state.filter === "online" ? "online" : "in-person"} sessions for this course yet. Try ${other}, or check back next week.</p>`;
    return;
  }
  list.innerHTML = sessions.map((s) => {
    const full = s.seats === 0;
    const seatText = full ? "Full" : s.seats <= 5 ? `${s.seats} places left` : `${s.seats} places`;
    return `
    <label class="session">
      <input type="radio" name="session" value="${s.id}" ${full ? "disabled" : ""} ${state.session === s.id ? "checked" : ""} />
      <span class="session-body">
        <span class="s-date"><b>${fmtDay(s.startDate)}</b><small>${fmtMon(s.startDate)}</small></span>
        <span class="s-main">
          <span class="s-title">${fmtRange(s.startDate, s.endDate)}</span><br />
          <span class="s-sub">${s.time}, ${s.place}. With ${s.teacher}</span>
        </span>
        <span class="s-tag">
          <span class="s-format ${s.format}">${s.format === "online" ? "Online" : "In person"}</span>
          <span class="s-seats ${!full && s.seats <= 5 ? "low" : ""}">${seatText}</span>
        </span>
      </span>
    </label>`;
  }).join("");
}

/* ---------- Summary ---------- */
function setSum(id, text) {
  const el = $(id);
  el.textContent = text || (id === "#sum-where" || id === "#sum-fee" ? "—" : "Not chosen yet");
  el.classList.toggle("is-empty", !text);
}
function updateSummary() {
  const c = COURSES.find((x) => x.id === state.course);
  const s = SESSIONS.find((x) => x.id === state.session);
  setSum("#sum-course", c && c.name);
  setSum("#sum-session", s && `${fmtRange(s.startDate, s.endDate)}, ${s.time}`);
  setSum("#sum-where", s && s.place);
  setSum("#sum-fee", c && fmtMoney(c.fee));
}

/* ---------- Validation ---------- */
const RULES = {
  firstName: (v) => v.trim() ? "" : "Enter your first name.",
  lastName:  (v) => v.trim() ? "" : "Enter your last name.",
  email:     (v) => !v.trim() ? "Enter your email address." : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Enter an email address like name@example.com.",
  phone:     (v) => v.replace(/[^\d]/g, "").length >= 7 ? "" : "Enter a mobile number with at least 7 digits.",
  city:      (v) => v.trim() ? "" : "Enter your city.",
  age:       (v) => v ? "" : "Select your age group.",
};

function setFieldError(input, msg) {
  const field = input.closest(".field");
  const err = $(".field-error", field);
  err.textContent = msg;
  field.classList.toggle("is-invalid", !!msg);
  input.setAttribute("aria-invalid", msg ? "true" : "false");
  if (msg) input.setAttribute("aria-describedby", err.id || (err.id = `${input.id}-err`));
  return !msg;
}

function validateField(input) {
  if (input.id === "consent") {
    return setFieldError(input, input.checked ? "" : "Tick the box to agree before registering.");
  }
  const rule = RULES[input.name];
  return rule ? setFieldError(input, rule(input.value)) : true;
}

function validateAll() {
  let firstBad = null;
  const courseErr = $("#course-error");
  const sessionErr = $("#session-error");
  courseErr.textContent = state.course ? "" : "Choose a course to continue.";
  sessionErr.textContent = !state.course ? "" : state.session ? "" : "Pick a session for your course.";
  if (!state.course) firstBad = $('input[name="course"]');
  else if (!state.session) firstBad = $('input[name="session"]:not(:disabled)') || $("#session-list");

  $$("#reg-form [required]").forEach((input) => {
    if (input.name === "course" || input.name === "session") return;
    if (!validateField(input) && !firstBad) firstBad = input;
  });
  return firstBad;
}

/* ---------- Submit ---------- */
function makeRef() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let r = "AOL-";
  for (let i = 0; i < 6; i++) r += chars[Math.floor(Math.random() * chars.length)];
  return r;
}

async function submitRegistration(data) {
  if (!SHEET_ENDPOINT) {
    // Test mode: keep registrations in this browser only.
    const saved = JSON.parse(localStorage.getItem("aol-registrations") || "[]");
    saved.push(data);
    localStorage.setItem("aol-registrations", JSON.stringify(saved));
    await new Promise((r) => setTimeout(r, 600));
    return data;
  }

  // Sent as text/plain so the browser skips the CORS preflight Apps Script can't answer.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const res = await fetch(SHEET_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(data),
      signal: controller.signal,
    });
    const reply = await res.json();
    if (!reply.ok) throw new Error(reply.error || "Not saved");
    return data;
  } finally {
    clearTimeout(timer);
  }
}

let lastRegistration = null;

async function onSubmit(e) {
  e.preventDefault();
  const firstBad = validateAll();
  if (firstBad) {
    firstBad.focus({ preventScroll: true });
    firstBad.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    return;
  }

  const form = e.currentTarget;
  const btn = $('button[type="submit"]', form);
  btn.disabled = true;
  btn.textContent = "Registering…";
  $("#submit-error").textContent = "";

  const fd = new FormData(form);
  const course = COURSES.find((c) => c.id === state.course);
  const session = SESSIONS.find((s) => s.id === state.session);
  const data = {
    ref: makeRef(),
    createdAt: new Date().toISOString(),
    course: course.name,
    sessionId: session.id,
    sessionDates: fmtRange(session.startDate, session.endDate),
    sessionTime: session.time,
    place: session.place,
    teacher: session.teacher,
    fee: course.fee,
    firstName: fd.get("firstName").trim(),
    lastName: fd.get("lastName").trim(),
    email: fd.get("email").trim(),
    phone: fd.get("phone").trim(),
    city: fd.get("city").trim(),
    age: fd.get("age"),
    experience: fd.get("experience"),
    notes: fd.get("health").trim(),
    website: fd.get("website") || "", // honeypot: real people leave this empty
  };

  try {
    await submitRegistration(data);
  } catch {
    btn.disabled = false;
    btn.textContent = "Register now";
    const err = $("#submit-error");
    err.textContent = "Registration didn't go through. Check your connection and select Register now again.";
    err.scrollIntoView({ block: "center" });
    return;
  }

  lastRegistration = { ...data, session };
  $("#c-name").textContent = data.firstName;
  $("#c-email").textContent = data.email;
  $("#c-course").textContent = data.course;
  $("#c-session").textContent = `${data.sessionDates}, ${data.sessionTime}`;
  $("#c-where").textContent = `${data.place}, with ${data.teacher}`;
  $("#c-ref").textContent = data.ref;

  $(".register-head").hidden = true;
  $(".register-layout").hidden = true;
  const confirm = $("#confirm");
  confirm.hidden = false;
  confirm.scrollIntoView({ block: "start" });
  confirm.focus({ preventScroll: true });
}

/* ---------- Calendar file ---------- */
function icsDate(d) {
  return d.toISOString().slice(0, 10).replace(/-/g, "");
}
function downloadIcs() {
  if (!lastRegistration) return;
  const { session, course, ref, place, teacher, sessionTime } = lastRegistration;
  const end = new Date(session.endDate);
  end.setDate(end.getDate() + 1);
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Art of Living Registration//EN",
    "BEGIN:VEVENT",
    `UID:${ref}@artofliving-registration`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z`,
    `DTSTART;VALUE=DATE:${icsDate(session.startDate)}`,
    `DTEND;VALUE=DATE:${icsDate(end)}`,
    `SUMMARY:${course}`,
    `LOCATION:${place}`,
    `DESCRIPTION:${sessionTime} each day. Teacher: ${teacher}. Reference ${ref}.`,
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: `${course.replace(/\s+/g, "-")}.ics` });
  document.body.append(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/* ---------- Reset ---------- */
function resetForm() {
  const form = $("#reg-form");
  form.reset();
  state.course = state.session = null;
  $$(".field.is-invalid").forEach((f) => f.classList.remove("is-invalid"));
  $$(".field-error").forEach((e) => (e.textContent = ""));
  const btn = $('button[type="submit"]', form);
  btn.disabled = false;
  btn.textContent = "Register now";
  renderSessions();
  updateSummary();
  $("#confirm").hidden = true;
  $(".register-head").hidden = false;
  $(".register-layout").hidden = false;
  $("#register").scrollIntoView({ block: "start" });
  $('input[name="course"]').focus({ preventScroll: true });
}

/* ---------- Wire up ---------- */
function init() {
  renderCourses();
  const form = $("#reg-form");

  form.addEventListener("change", (e) => {
    const t = e.target;
    if (t.name === "course") {
      state.course = t.value;
      state.session = null;
      $("#course-error").textContent = "";
      renderSessions();
      updateSummary();
    } else if (t.name === "session") {
      state.session = t.value;
      $("#session-error").textContent = "";
      updateSummary();
    } else if (t.id === "consent" || t.tagName === "SELECT") {
      validateField(t);
    }
  });

  // Validate text fields when the person leaves them, then live once they've been flagged.
  form.addEventListener("focusout", (e) => {
    const t = e.target;
    if (t.matches("input[required]:not([type=radio]):not([type=checkbox])") && t.value) validateField(t);
  });
  form.addEventListener("input", (e) => {
    const t = e.target;
    if (t.closest(".field")?.classList.contains("is-invalid")) validateField(t);
  });

  $$(".filter").forEach((btn) => btn.addEventListener("click", () => {
    state.filter = btn.dataset.filter;
    $$(".filter").forEach((b) => {
      const on = b === btn;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on);
    });
    // Keep the chosen session only if it still matches the filter.
    const s = SESSIONS.find((x) => x.id === state.session);
    if (s && state.filter !== "all" && s.format !== state.filter) { state.session = null; updateSummary(); }
    renderSessions();
  }));

  form.addEventListener("submit", onSubmit);
  $("#add-cal").addEventListener("click", downloadIcs);
  $("#register-another").addEventListener("click", resetForm);
}

init();
