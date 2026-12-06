function render() {
  const list = document.getElementById("list");
  let soon = 0, exp = 0;

  list.innerHTML = items.length ? items.map(item => {
    const d = daysLeft(item);
    const total = item.warrantyMonths * 30;
    const pct = Math.max(0, Math.min(1, d / total));
    const s = status(d);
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
      <div><h3>${item.name}</h3><p>${text}</p></div>
      <button class="del" onclick="removeItem(${item.id})">✕</button>
    </div>`;
  }).join("") : `<div class="empty">No items yet. Add your first purchase above.</div>`;

  document.getElementById("s-total").textContent = items.length;
  document.getElementById("s-soon").textContent = soon;
  document.getElementById("s-exp").textContent = exp;
}
async function removeItem(id) {
  await fetch(`${API}/${id}`, { method: "DELETE" });
  load();
}