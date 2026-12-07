const STORAGE_KEY = "ziyofat_reservations_v1";

const TABLES = [
  { id: "T1", name: "Stol #1", zone: "Deraza oldi", seats: 2 },
  { id: "T2", name: "Stol #2", zone: "Deraza oldi", seats: 2 },
  { id: "T3", name: "Stol #3", zone: "Deraza oldi", seats: 4 },
  { id: "T4", name: "Stol #4", zone: "Oilaviy zal", seats: 4 },
  { id: "T5", name: "Stol #5", zone: "Oilaviy zal", seats: 6 },
  { id: "T6", name: "Stol #6", zone: "Oilaviy zal", seats: 6 },
  { id: "T7", name: "VIP Stol #7", zone: "VIP xona", seats: 6 },
  { id: "T8", name: "VIP Stol #8", zone: "VIP xona", seats: 8 }
];

const state = {
  activeZone: "all",
  selectedTableId: null,
  reservations: loadReservations()
};

const tablesGrid = document.getElementById("tablesGrid");
const zoneFilters = document.getElementById("zoneFilters");
const bookingForm = document.getElementById("bookingForm");
const bookingDate = document.getElementById("bookingDate");
const bookingTime = document.getElementById("bookingTime");
const guestsCount = document.getElementById("guestsCount");
const selectedTableInput = document.getElementById("selectedTableInput");
const guestName = document.getElementById("guestName");
const guestPhone = document.getElementById("guestPhone");
const guestNote = document.getElementById("guestNote");
const formMessage = document.getElementById("formMessage");
const reservationsList = document.getElementById("reservationsList");
const clearAllBtn = document.getElementById("clearAllBtn");

function loadReservations() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveReservations() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.reservations));
}

function getTodayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now - offset).toISOString().split("T")[0];
}

function isTableBooked(tableId, date, time) {
  return state.reservations.some(
    (item) => item.tableId === tableId && item.date === date && item.time === time
  );
}

function showMessage(text, type = "error") {
  formMessage.textContent = text;
  formMessage.className = `form-message is-${type}`;
}

function clearMessage() {
  formMessage.textContent = "";
  formMessage.className = "form-message";
}

function syncSelectedTableInput() {
  const table = TABLES.find((t) => t.id === state.selectedTableId);
  if (!table) {
    selectedTableInput.value = "";
    return;
  }

  const booked = isTableBooked(table.id, bookingDate.value, bookingTime.value);
  if (booked) {
    state.selectedTableId = null;
    selectedTableInput.value = "";
  } else {
    selectedTableInput.value = `${table.name} (${table.zone}, ${table.seats} kishi)`;
  }
}

function renderTables() {
  const date = bookingDate.value;
  const time = bookingTime.value;
  const filtered =
    state.activeZone === "all"
      ? TABLES
      : TABLES.filter((table) => table.zone === state.activeZone);

  tablesGrid.innerHTML = "";

  filtered.forEach((table) => {
    const booked = isTableBooked(table.id, date, time);
    const selected = state.selectedTableId === table.id && !booked;

    const card = document.createElement("button");
    card.type = "button";
    card.className = "table-card";
    if (booked) card.classList.add("is-booked");
    if (selected) card.classList.add("is-selected");
    card.disabled = booked;

    let badgeClass = "badge--available";
    let badgeText = "Bo‘sh";
    if (booked) {
      badgeClass = "badge--booked";
      badgeText = "Band";
    } else if (selected) {
      badgeClass = "badge--selected";
      badgeText = "Tanlangan";
    }

    card.innerHTML = `
      <div class="table-card__top">
        <span class="table-card__name">${table.name}</span>
        <span class="badge ${badgeClass}">${badgeText}</span>
      </div>
      <p class="table-card__meta">Zona: ${table.zone}</p>
      <p class="table-card__meta">Sig‘imi: ${table.seats} kishigacha</p>
    `;

    if (!booked) {
      card.addEventListener("click", () => {
        state.selectedTableId = table.id;
        clearMessage();
        syncSelectedTableInput();
        renderTables();
      });
    }

    tablesGrid.appendChild(card);
  });
}

function renderReservations() {
  if (!state.reservations.length) {
    reservationsList.innerHTML = `
      <p class="hero__note">Hozircha tasdiqlangan bronlar yo‘q. Stol tanlab, birinchi bronni yarating.</p>
    `;
    return;
  }

  reservationsList.innerHTML = "";

  state.reservations.forEach((item) => {
    const row = document.createElement("div");
    row.className = "reservation-item";

    row.innerHTML = `
      <div class="reservation-item__top">
        <span class="reservation-item__title">${item.tableName} • ${item.date} (${item.time})</span>
        <button type="button" class="btn btn--text" data-id="${item.id}">Bekor qilish</button>
      </div>
      <p class="reservation-item__details">
        Mehmon: <strong>${item.guestName}</strong> (${item.guestPhone}) • ${item.guests} kishi
      </p>
      ${item.note ? `<p class="reservation-item__details">Izoh: ${item.note}</p>` : ""}
    `;

    row.querySelector("button").addEventListener("click", () => {
      state.reservations = state.reservations.filter((r) => r.id !== item.id);
      if (state.selectedTableId === item.tableId) {
        state.selectedTableId = null;
      }
      saveReservations();
      syncSelectedTableInput();
      renderTables();
      renderReservations();
      showMessage("Bron bekor qilindi.", "success");
    });

    reservationsList.appendChild(row);
  });
}

zoneFilters.addEventListener("click", (event) => {
  const btn = event.target.closest(".filter-btn");
  if (!btn) return;

  state.activeZone = btn.dataset.zone;
  zoneFilters.querySelectorAll(".filter-btn").forEach((el) => {
    el.classList.toggle("is-active", el === btn);
  });
  renderTables();
});

[bookingDate, bookingTime].forEach((input) => {
  input.addEventListener("change", () => {
    syncSelectedTableInput();
    renderTables();
  });
});

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  clearMessage();

  const date = bookingDate.value;
  const time = bookingTime.value;
  const guests = Number(guestsCount.value);
  const name = guestName.value.trim();
  const phone = guestPhone.value.trim();
  const note = guestNote.value.trim();

  if (!date || date < getTodayISO()) {
    showMessage("Iltimos, bugungi yoki kelgusi sanani tanlang.");
    return;
  }

  const table = TABLES.find((t) => t.id === state.selectedTableId);
  if (!table) {
    showMessage("Iltimos, sxemadan bo‘sh stolni tanlang.");
    return;
  }

  if (isTableBooked(table.id, date, time)) {
    syncSelectedTableInput();
    renderTables();
    showMessage("Bu stol tanlangan sana va vaqtda allaqachon band qilingan.");
    return;
  }

  if (guests > table.seats) {
    showMessage(`${table.name} faqat ${table.seats} kishigacha mo‘ljallangan. Mehmon sonini kamaytiring yoki kattaroq stol tanlang.`);
    return;
  }

  if (name.length < 2) {
    showMessage("Iltimos, ismingizni kiriting.");
    return;
  }

  const cleanDigits = phone.replace(/\D/g, "");
  if (cleanDigits.length < 9) {
    showMessage("Iltimos, to‘g‘ri telefon raqam kiriting.");
    return;
  }

  const newReservation = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    tableId: table.id,
    tableName: table.name,
    zone: table.zone,
    date,
    time,
    guests,
    guestName: name,
    guestPhone: phone,
    note
  };

  state.reservations.unshift(newReservation);
  saveReservations();

  state.selectedTableId = null;
  selectedTableInput.value = "";
  guestName.value = "";
  guestPhone.value = "";
  guestNote.value = "";

  renderTables();
  renderReservations();
  showMessage(`${table.name} (${date}, ${time}) muvaffaqiyatli bron qilindi!`, "success");
});

clearAllBtn.addEventListener("click", () => {
  if (!state.reservations.length) return;
  state.reservations = [];
  saveReservations();
  syncSelectedTableInput();
  renderTables();
  renderReservations();
  showMessage("Barcha bronlar tozalandi.", "success");
});

function init() {
  const today = getTodayISO();
  bookingDate.min = today;
  bookingDate.value = today;
  renderTables();
  renderReservations();
}

init();


// Erkinova Sevinch — Tekshiruv va ishonchlilik: kiritilgan matnni tozalash yordamchisi
function sanitizeBookingInput(value) {
  return String(value ?? "").trim();
}