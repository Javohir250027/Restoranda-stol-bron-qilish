const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 3000;
const DATA_FILE = path.join(__dirname, "bookings.json");

const DEFAULT_TABLES = [
    { id: 1, name: "Stol №1", seats: 2, zone: "Deraza oldi", booked: false, booking: null },
    { id: 2, name: "Stol №2", seats: 4, zone: "Zal markazi", booked: false, booking: null },
    { id: 3, name: "Stol №3", seats: 4, zone: "Zal markazi", booked: false, booking: null },
    { id: 4, name: "Stol №4", seats: 6, zone: "Oilaviy burchak", booked: false, booking: null },
    { id: 5, name: "Stol №5", seats: 2, zone: "Deraza oldi", booked: false, booking: null },
    { id: 6, name: "Stol №6", seats: 8, zone: "VIP xona", booked: false, booking: null }
];

function readTables() {
    if (!fs.existsSync(DATA_FILE)) {
        fs.writeFileSync(DATA_FILE, JSON.stringify(DEFAULT_TABLES, null, 2), "utf8");
        return DEFAULT_TABLES;
    }
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}

function writeTables(data) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf8");
}

const server = http.createServer((req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
        res.writeHead(204);
        res.end();
        return;
    }

    if (req.url === "/api/tables" && req.method === "GET") {
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify(readTables()));
        return;
    }

    if (req.url === "/api/bookings" && req.method === "POST") {
        let body = "";
        req.on("data", (chunk) => {
            body += chunk.toString();
        });

        req.on("end", () => {
            try {
                const { tableId, name, phone, time, count } = JSON.parse(body);

                if (!name || !phone || !time || Number(count) < 1) {
                    res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
                    res.end(JSON.stringify({ message: "Ism, telefon, vaqt va kamida 1 mehmon kiriting" }));
                    return;
                }

                let tables = readTables();
                const target = tables.find((t) => t.id === Number(tableId));

                if (!target) {
                    res.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
                    res.end(JSON.stringify({ message: "Stol topilmadi" }));
                    return;
                }

                if (target.booked) {
                    res.writeHead(409, { "Content-Type": "application/json; charset=utf-8" });
                    res.end(JSON.stringify({ message: "Bu stol allaqachon band qilingan" }));
                    return;
                }

                tables = tables.map((t) =>
                    t.id === Number(tableId)
                        ? { ...t, booked: true, booking: { name, phone, time, count: Number(count) } }
                        : t
                );

                writeTables(tables);
                res.writeHead(201, { "Content-Type": "application/json; charset=utf-8" });
                res.end(JSON.stringify({ message: "Stol muvaffaqiyatli bron qilindi", tables }));
            } catch (err) {
                res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
                res.end(JSON.stringify({ message: "Noto‘g‘ri so‘rov yuborildi" }));
            }
        });
        return;
    }

    if (req.url === "/api/cancel" && req.method === "POST") {
        let body = "";
        req.on("data", (chunk) => {
            body += chunk.toString();
        });

        req.on("end", () => {
            try {
                const { tableId } = JSON.parse(body);
                let tables = readTables();
                const target = tables.find((t) => t.id === Number(tableId));

                if (!target) {
                    res.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
                    res.end(JSON.stringify({ message: "Stol topilmadi" }));
                    return;
                }

                tables = tables.map((t) =>
                    t.id === Number(tableId)
                        ? { ...t, booked: false, booking: null }
                        : t
                );

                writeTables(tables);
                res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
                res.end(JSON.stringify({ message: "Bron bekor qilindi", tables }));
            } catch (err) {
                res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
                res.end(JSON.stringify({ message: "Noto‘g‘ri so‘rov yuborildi" }));
            }
        });
        return;
    }

    res.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ message: "Endpoint topilmadi" }));
});

server.listen(PORT, () => {
    console.log(`Server http://localhost:${PORT} manzilida ishga tushdi`);
});