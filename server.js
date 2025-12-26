import express from "express";
import http from "http";
import { Server } from "socket.io";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => res.sendFile(path.join(__dirname, "public/index.html")));
app.get("/:slug", (req, res) => res.sendFile(path.join(__dirname, "public/pad.html")));

const pads = new Map(); // slug -> { text, t }

io.on("connection", (s) => {
  s.on("join", (slug) => {
    slug = String(slug || "").trim().slice(0, 80) || "home";
    s.join(slug);

    if (!pads.has(slug)) pads.set(slug, { text: "", t: Date.now() });
    s.emit("init", pads.get(slug).text);
  });

  s.on("edit", ({ slug, text }) => {
    slug = String(slug || "").trim().slice(0, 80) || "home";
    text = String(text ?? "");
    if (text.length > 200000) text = text.slice(0, 200000);

    pads.set(slug, { text, t: Date.now() });
    s.to(slug).emit("remote", text);
  });
});


setInterval(() => {
  const now = Date.now();
  for (const [k, v] of pads) {
    if (now - v.t > 60 * 60 * 1000) pads.delete(k); // 1 hour
  }
}, 10 * 60 * 1000);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Running: http://localhost:${PORT}`));
