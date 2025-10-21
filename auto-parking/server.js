const express = require("express");
const fs = require("fs");
const app = express();
app.use(express.json());
app.use(express.static("public"));

// Load data awal dari file JSON
let parkingHistory = [];
try {
  const rawData = fs.readFileSync("data.json");
  parkingHistory = JSON.parse(rawData);
} catch (err) {
  console.log("data.json belum ada atau kosong, buat baru");
}

// Status slot realtime
let parkingStatus = { slot1: false, slot2: false };

// Endpoint ESP32 mengirim status slot
app.post("/update", (req, res) => {
  const { slot1, slot2 } = req.body;
  parkingStatus.slot1 = slot1 === 1;
  parkingStatus.slot2 = slot2 === 1;

  // Simpan histori kendaraan jika slot baru terisi
  const timestamp = new Date().toLocaleString();
  if (slot1 === 1 && !parkingHistory.find(d => d.id === 1 && d.status === "terisi")) {
    parkingHistory.push({ id: 1, nama: "Motor 1", waktu: timestamp, status: "terisi" });
  } else if (slot1 === 0) {
    // Update status slot 1 jadi kosong di histori
    parkingHistory = parkingHistory.map(d => d.id === 1 ? {...d, status: "kosong"} : d);
  }

  if (slot2 === 1 && !parkingHistory.find(d => d.id === 2 && d.status === "terisi")) {
    parkingHistory.push({ id: 2, nama: "Motor 2", waktu: timestamp, status: "terisi" });
  } else if (slot2 === 0) {
    parkingHistory = parkingHistory.map(d => d.id === 2 ? {...d, status: "kosong"} : d);
  }

  // Simpan ke file data.json
  fs.writeFileSync("data.json", JSON.stringify(parkingHistory, null, 2));

  res.send("OK");
});

// Endpoint untuk website ambil status slot & histori
app.get("/status", (req, res) => {
  res.json({ parkingStatus, parkingHistory });
});

app.listen(3000, () => console.log("Server berjalan di http://localhost:3000"));
