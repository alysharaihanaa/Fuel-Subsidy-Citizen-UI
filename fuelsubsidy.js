// =========================
// LocalStorage Utilities
// =========================
const USERS_KEY = "fs_users_v1";
const TXS_KEY = "fs_purchases_v1";
const DTX_KEY = "fs_detailed_txs_v1";

function loadJSON(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
}
function saveJSON(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// Load storage
let users = loadJSON(USERS_KEY, {});
let purchases = loadJSON(TXS_KEY, {});
let detailed = loadJSON(DTX_KEY, []);

// Helper to insert multiline text
function setText(id, text) {
  document.getElementById(id).textContent = text;
}

// =========================
// TAB HANDLING
// =========================
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document
      .querySelectorAll(".tab-btn")
      .forEach((b) => b.classList.remove("active"));

    btn.classList.add("active");

    const tab = btn.dataset.tab;
    document
      .querySelectorAll(".tab-panel")
      .forEach((p) => (p.style.display = "none"));

    document.getElementById(tab).style.display = "block";
  });
});

// =========================
// REGISTRATION
// =========================
document.getElementById("btn_register").addEventListener("click", () => {
  const name = document.getElementById("reg_name").value.trim();
  const ic = document.getElementById("reg_ic").value.trim();
  const vehicle = document.getElementById("reg_vehicle").value.trim();

  if (!name || !ic || !vehicle) {
    return setText("reg_output", "❗ Please fill all fields.");
  }
  if (users[ic]) {
    return setText("reg_output", "❌ Registration failed:\nIC already registered.");
  }

  // Eligibility: only exactly 12 digits
  const eligible = ic.length === 12;

  users[ic] = { name, ic, vehicle, eligible, quota: 30 };
  purchases[ic] = [];

  saveJSON(USERS_KEY, users);
  saveJSON(TXS_KEY, purchases);

  setText(
    "reg_output",
    `✅ Registration successful!\nEligibility Status: ${eligible ? "Eligible - Subsidised Price" : "Not Eligible - Market Price"}`
  );
}); 

// =========================
// CHECK ELIGIBILITY
// =========================
document.getElementById("btn_check").addEventListener("click", () => {
  const ic = document.getElementById("check_ic").value.trim();

  if (!users[ic]) {
    return setText("check_output", "❌ IC not found.\nPlease register first.");
  }

  const u = users[ic];
  const msg =
    `🧾 Name: ${u.name}\n` +
    `🚗 Vehicle: ${u.vehicle}\n` +
    `📌 Eligibility: ${u.eligible ? "Eligible" : "Not Eligible"}\n` +
    `⛽ Quota Remaining: ${u.quota}L`;

  setText("check_output", msg);
});

// =========================
// QR GENERATION
// =========================
document.getElementById("btn_qr").addEventListener("click", () => {
  const ic = document.getElementById("qr_ic").value.trim();

  if (!users[ic]) {
    document.getElementById("qr_img").src = "";
    return setText("add_tx_output", "❌ No QR available.\nPlease register first.");
  }

  const qrUrl =
    "https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=" +
    encodeURIComponent(ic);

  document.getElementById("qr_img").src = qrUrl;
});

// =========================
// BUY FUEL
// =========================
document.getElementById("btn_buy").addEventListener("click", () => {
  const ic = document.getElementById("buy_ic").value.trim();
  const liters = Number(document.getElementById("buy_liters").value);

  if (!users[ic]) {
    return setText("buy_output", "❌ IC not registered.");
  }

  const u = users[ic];

  if (liters > u.quota) {
    return setText("buy_output", `⛽ Not enough quota.\nRemaining: ${u.quota}L`);
  }

  u.quota -= liters;
  purchases[ic].push(`Purchased ${liters}L — ${new Date().toLocaleString()}`);

  saveJSON(USERS_KEY, users);
  saveJSON(TXS_KEY, purchases);

  setText(
    "buy_output",
    `✅ Purchase recorded!\nYou bought ${liters}L.\nRemaining quota: ${u.quota}L`
  );
});

// =========================
// TRANSACTION HISTORY
// =========================
document.getElementById("btn_hist").addEventListener("click", () => {
  const ic = document.getElementById("hist_ic").value.trim();

  if (!purchases[ic]) {
    return setText("hist_output", "❌ IC not registered or no history.");
  }

  const list = purchases[ic];

  setText("hist_output", list.length ? list.join("\n") : "No transactions yet.");
});

