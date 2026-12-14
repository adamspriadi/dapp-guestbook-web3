// =========================================================================
// 1. TEMPELKAN ALAMAT SMART CONTRACT HASIL DEPLOY DARI REMIX IDE DI BAWAH INI:
// =========================================================================
const CONTRACT_ADDRESS = "0x3781d8C1998722299Faf5Cfca8540989593ead64";

// 2. ABI Smart Contract (Sesuai dengan contracts/Guestbook.sol)
const CONTRACT_ABI = [
  "function tulisPesan(string _nama, uint8 _rating, string _isiPesan)",
  "function ambilSemuaPesan() view returns (tuple(uint256 id, address pengirim, string nama, uint8 rating, string isiPesan, uint256 waktu)[])",
  "function totalPesan() view returns (uint256)",
  "event PesanBaru(uint256 indexed id, address indexed pengirim, string nama, uint8 rating, string isiPesan, uint256 waktu)"
];

let provider, signer, contract;

const btnConnect = document.getElementById("btnConnect");
const btnRefresh = document.getElementById("btnRefresh");
const formPesan = document.getElementById("formPesan");
const statusText = document.getElementById("statusText");
const configWarning = document.getElementById("configWarning");

// Sembunyikan kotak peringatan jika alamat kontrak sudah diisi
if (CONTRACT_ADDRESS && CONTRACT_ADDRESS.startsWith("0x") && CONTRACT_ADDRESS.length === 42) {
  configWarning.classList.add("hidden");
}

function formatAddress(addr) {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

function renderStars(count) {
  const n = Number(count) || 5;
  return "⭐".repeat(n);
}

async function connectWallet() {
  if (!window.ethereum) {
    alert("MetaMask tidak terdeteksi! Silakan pasang ekstensi MetaMask di browser Anda.");
    return;
  }

  try {
    provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    signer = await provider.getSigner();

    const address = await signer.getAddress();
    const network = await provider.getNetwork();

    document.getElementById("walletBar").classList.remove("hidden");
    document.getElementById("walletAddress").textContent = formatAddress(address);
    document.getElementById("networkBadge").textContent = `Chain ID: ${network.chainId}`;
    btnConnect.textContent = "Wallet Terhubung";

    if (!CONTRACT_ADDRESS || CONTRACT_ADDRESS.includes("TEMPEL_ALAMAT")) {
      statusText.textContent = "⚠️ Alamat kontrak belum diisi di file app.js!";
      return;
    }

    contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
    await muatPesan();
  } catch (err) {
    console.error(err);
    statusText.textContent = "Koneksi MetaMask dibatalkan atau gagal.";
  }
}

async function muatPesan() {
  if (!contract) return;
  const container = document.getElementById("daftarPesan");
  container.innerHTML = "<p class='empty'>Mengambil data dari blockchain...</p>";

  try {
    const data = await contract.ambilSemuaPesan();
    document.getElementById("totalPesan").textContent = data.length;

    if (data.length === 0) {
      container.innerHTML = "<p class='empty'>Belum ada pesan tercatat. Jadilah pengunjung pertama!</p>";
      return;
    }

    container.innerHTML = "";
    [...data].reverse().forEach((item) => {
      const tanggal = new Date(Number(item.waktu) * 1000).toLocaleString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });

      const div = document.createElement("div");
      div.className = "msg-item";
      div.innerHTML = `
        <div class="msg-top">
          <div class="msg-author">
            <strong>${escapeHtml(item.nama)}</strong>
            <span class="msg-addr" title="${item.pengirim}">${formatAddress(item.pengirim)}</span>
          </div>
          <span class="msg-stars">${renderStars(item.rating)}</span>
        </div>
        <p class="msg-body">${escapeHtml(item.isiPesan)}</p>
        <div class="msg-footer">
          <span>Catatan #${Number(item.id)}</span>
          <span>${tanggal}</span>
        </div>
      `;
      container.appendChild(div);
    });
  } catch (err) {
    console.error(err);
    container.innerHTML =
      "<p class='empty'>Gagal membaca data kontrak. Pastikan jaringan MetaMask sama dengan jaringan saat Deploy di Remix.</p>";
  }
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

formPesan.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!contract) {
    alert("Hubungkan MetaMask dan isi CONTRACT_ADDRESS di app.js terlebih dahulu!");
    return;
  }

  const nama = document.getElementById("inputNama").value.trim();
  const rating = Number(document.getElementById("inputRating").value);
  const pesan = document.getElementById("inputPesan").value.trim();
  const btnKirim = document.getElementById("btnKirim");

  try {
    btnKirim.disabled = true;
    statusText.textContent = "⏳ Silakan konfirmasi transaksi di pop-up MetaMask...";

    const tx = await contract.tulisPesan(nama, rating, pesan);
    statusText.textContent = "⏳ Transaksi dikirim, menunggu konfirmasi blok blockchain...";
    await tx.wait();

    statusText.textContent = "✅ Pesan & ulasan berhasil dicatat permanen di Blockchain!";
    document.getElementById("inputNama").value = "";
    document.getElementById("inputPesan").value = "";
    await muatPesan();
  } catch (err) {
    console.error(err);
    statusText.textContent = "❌ Transaksi dibatalkan atau gagal diproses.";
  } finally {
    btnKirim.disabled = false;
  }
});

// Auto-reload saat ganti akun atau jaringan di MetaMask
if (window.ethereum) {
  window.ethereum.on("accountsChanged", () => connectWallet());
  window.ethereum.on("chainChanged", () => window.location.reload());
}

btnConnect.addEventListener("click", connectWallet);
btnRefresh.addEventListener("click", muatPesan);
