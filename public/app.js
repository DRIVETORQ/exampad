document.getElementById("goForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const v = (document.getElementById("slug").value || "").trim();
  if (!v) return document.getElementById("slug").focus();
  location.href = `/${encodeURIComponent(v)}`;
});
