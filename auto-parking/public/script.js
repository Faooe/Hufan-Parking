// Navbar scroll effect
window.addEventListener("scroll", () => {
  const header = document.querySelector("header");
  header.classList.toggle("scrolled", window.scrollY > 50);
});

// Animasi muncul saat scroll
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add("show");
  });
});
document.querySelectorAll(".hidden").forEach(el => observer.observe(el));

// --- Update UI dari server ---
const slots = [document.getElementById("slot1"), document.getElementById("slot2")];
const totalCount = document.getElementById("totalCount");
const availableCount = document.getElementById("availableCount");
const occupiedCount = document.getElementById("occupiedCount");
const dataTable = document.getElementById("dataTable");

function updateUI(data) {
  const parkingStatus = data.parkingStatus;
  const history = data.parkingHistory;

  let available = 0;
  let occupied = 0;

  // Update slot indicator
  slots.forEach((slotEl, index) => {
    const status = index === 0 ? parkingStatus.slot1 : parkingStatus.slot2;
    slotEl.classList.toggle("occupied", status);
    slotEl.classList.toggle("available", !status);
    slotEl.querySelector("p").textContent = `Slot ${index + 1} - ${status ? "Terisi" : "Tersedia"}`;
    status ? occupied++ : available++;
  });

  totalCount.textContent = slots.length;
  availableCount.textContent = available;
  occupiedCount.textContent = occupied;

  // Update tabel histori
  dataTable.innerHTML = "";
  history.forEach(d => {
    dataTable.innerHTML += `
      <tr>
        <td>${d.id}</td>
        <td>${d.nama}</td>
        <td>${d.waktu}</td>
      </tr>`;
  });
}

// Polling data setiap 2 detik
async function fetchStatus() {
  try {
    const res = await fetch("/status");
    const data = await res.json();
    updateUI(data);
  } catch (err) {
    console.error("Gagal mengambil data:", err);
  }
}

setInterval(fetchStatus, 2000);
fetchStatus();
