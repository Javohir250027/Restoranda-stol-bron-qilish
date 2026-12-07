const API_URL = "http://localhost:3000";

const tablesContainer = document.getElementById("tables-container");
const modal = document.getElementById("booking-modal");
const closeModalBtn = document.getElementById("close-modal");
const modalTitle = document.getElementById("modal-title");
const tableIdInput = document.getElementById("table-id");
const bookingForm = document.getElementById("booking-form");
const bookingMessage = document.getElementById("booking-message");

let tables = [];
let currentFilter = "all";

document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        currentFilter = btn.dataset.filter;
        renderTables();
    });
});

async function loadTables() {
    try {
        const response = await fetch(`${API_URL}/api/tables`);
        if (!response.ok) {
            throw new Error("Serverdan ma'lumot olib bo'lmadi");
        }
        tables = await response.json();
        renderTables();
    } catch (err) {
        tablesContainer.innerHTML = `
            <p class="error-text">
                Backend server bilan bog‘lanib bo‘lmadi. Server ishlayotganini tekshiring (http://localhost:3000).
            </p>
        `;
    }
}

function renderTables() {


    tablesContainer.innerHTML = "";
const filteredTables = tables.filter((table) => {
    if (currentFilter === "available") return !table.booked;
    if (currentFilter === "booked") return table.booked;
    return true;
});
    filteredTables.forEach((table) => {
        const card = document.createElement("div");
        card.className = `table-card ${table.booked ? "booked" : "available"}`;

        card.innerHTML = `
            <h3>${table.name}</h3>
            <p><strong>Joylar soni:</strong> ${table.seats} kishi</p>
            <p><strong>Joylashuv:</strong> ${table.zone}</p>
            <p><strong>Holati:</strong> ${table.booked ? "Band" : "Bo‘sh"}</p>
            ${
                table.booked && table.booking
                    ? `<p class="booking-info"><strong>Band qilgan:</strong> ${table.booking.name} (${table.booking.time})</p>`
                    : ""
            }
            ${
                table.booked
                    ? `<button onclick="cancelBooking(${table.id})">Bronni bekor qilish</button>`
                    : `<button onclick="openBookingModal(${table.id})">Bron qilish</button>`
            }
        `;

        tablesContainer.appendChild(card);
    });
}

window.openBookingModal = function (tableId) {
    const selectedTable = tables.find((t) => t.id === tableId);
    if (!selectedTable || selectedTable.booked) return;

    tableIdInput.value = selectedTable.id;
    modalTitle.textContent = `${selectedTable.name} (${selectedTable.zone}) — Bron qilish`;
    bookingMessage.textContent = "";
    bookingForm.reset();
    tableIdInput.value = selectedTable.id;
    modal.classList.remove("hidden");
};

window.cancelBooking = async function (tableId) {
    try {
        const response = await fetch(`${API_URL}/api/cancel`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ tableId })
        });

        const data = await response.json();
        if (!response.ok) {
            alert(data.message || "Bronni bekor qilishda xatolik yuz berdi");
            return;
        }

        tables = data.tables;
        renderTables();
    } catch (err) {
        alert("Server bilan aloqa uzildi");
    }
};

function closeBookingModal() {
    modal.classList.add("hidden");
}

closeModalBtn.addEventListener("click", closeBookingModal);
window.addEventListener("click", (e) => {
    if (e.target === modal) {
        closeBookingModal();
    }
});

bookingForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const payload = {
        tableId: Number(tableIdInput.value),
        name: document.getElementById("guest-name").value.trim(),
        phone: document.getElementById("guest-phone").value.trim(),
        time: document.getElementById("guest-time").value,
        count: Number(document.getElementById("guest-count").value)
    };

    try {
        const response = await fetch(`${API_URL}/api/bookings`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok) {
            bookingMessage.textContent = data.message || "Xatolik yuz berdi";
            bookingMessage.style.color = "red";
            return;
        }

        tables = data.tables;
        renderTables();
        bookingMessage.textContent = data.message;
        bookingMessage.style.color = "green";

        setTimeout(() => {
            closeBookingModal();
        }, 900);
    } catch (err) {
        bookingMessage.textContent = "Server bilan aloqa uzildi";
        bookingMessage.style.color = "red";
    }
});

loadTables();