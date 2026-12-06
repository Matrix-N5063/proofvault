const API = "/api/items";
let items = [];

// private ID for this browser
function getOwner() {
  let id = null;
  try { id = localStorage.getItem("pv_owner"); } catch (e) {}
  if (!id) {
    id = (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID()
      : Date.now() + "-" + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
    try { localStorage.setItem("pv_owner", id); } catch (e) {}
  }
  return id;
}
const OWNER = getOwner();

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function daysLeft(item) {
  const end = new Date(item.date);
  end.setMonth(end.getMonth() + item.warrantyMonths);
  return Math.ceil((end - new Date()) / (1000 * 60 * 60 * 24));
}

function getStatus(days) {
  if (days < 0) return "red";
  if (days <= 30) return "orange";
  return "green";
}

function render() {
  const list = document.getElementById("list");
  let soon = 0, exp = 0;

  list.innerHTML = items.length ? items.map(item => {
    const d = daysLeft(item);
    const total = item.warrantyMonths * 30;
    const pct = Math.max(0, Math.min(1, d / total));
    const s = getStatus(d);
    if (s === "orange") soon++;
    if (s === "red") exp++;
    const text = d < 0 ? `Expired ${-d} days ago` : `${d} days left`;
    return `<div class="card glass ${s}">
      <div class="ring-wrap">
        <svg class="ring" viewBox="0 0 64 64">
          <circle class="track" cx="32" cy="32" r="26"/>
          <circle class="bar" cx="32" cy="32" r="26" stroke-dasharray="${(pct * 163.4).toFixed(1)} 163.4"/>
        </svg>
        <div class="ring-num">${d < 0 ? "!" : d}</div>
      </div>
      <div><h3>${esc(item.name)}</h3><p>${text}</p></div>
      <button class="del" onclick="removeItem(${Number(item.id)})">✕</button>
    </div>`;
  }).join("") : `<div class="empty">No items yet. Add your first purchase above.</div>`;

  document.getElementById("s-total").textContent = items.length;
  document.getElementById("s-soon").textContent = soon;
  document.getElementById("s-exp").textContent = exp;
}

async function removeItem(id) {
  await fetch(`${API}/${id}`, { method: "DELETE", headers: { "x-owner": OWNER } });
  load();
}

async function load() {
  const res = await fetch(API, { headers: { "x-owner": OWNER } });
  items = res.ok ? await res.json() : [];
  render();
}
load();

document.getElementById("addForm").addEventListener("submit", async e => {
  e.preventDefault();
  await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-owner": OWNER },
    body: JSON.stringify({
      name: document.getElementById("name").value,
      date: document.getElementById("date").value,
      warrantyMonths: Number(document.getElementById("months").value),
    }),
  });
  e.target.reset();
  load();
});