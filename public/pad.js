const slug = decodeURIComponent(location.pathname.slice(1) || "home");
document.getElementById("path").textContent = `exampad.com/${slug}`;

const ta = document.getElementById("t");
const ioClient = io();
let lock = false;
let last = "";
let timer = null;

ioClient.emit("join", slug);

ioClient.on("init", (text) => {
  last = text || "";
  ta.value = last;
});

ioClient.on("remote", (text) => {
  if (lock) return;
  lock = true;
  const pos = ta.selectionStart;
  ta.value = text || "";
  ta.setSelectionRange(pos, pos);
  last = ta.value;
  lock = false;
});

function sendNow() {
  if (lock) return;
  const v = ta.value;
  if (v === last) return;
  last = v;
  ioClient.emit("edit", { slug, text: v });
}

ta.addEventListener("input", () => {
  if (timer) clearTimeout(timer);
  timer = setTimeout(sendNow, 300);
});
