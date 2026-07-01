/**
 * KOPILINK - Megamendung Web Application SPA Logic
 * Features: LocalStorage Database, Hash Routing, Leaflet Maps, Chart.js Analytics, QR scanner/generator
 */

// Global State
const STATE = {
  products: [],
  farmers: [],
  batches: [],
  activeHomeMap: null,
  activeTraceMap: null,
  productionChart: null,
  varietyChart: null,
  html5QrScanner: null
};

// ==========================================
// 1. DATABASE SEED ENGINE (LOCAL STORAGE)
// ==========================================
const SEED_DATA = {
  products: [
    {
      id: "P-001",
      name: "Megamendung Yellow Honey",
      price: 85000,
      roast: "Medium",
      process: "Honey",
      notes: ["Citrus", "Honey", "Caramel", "Floral"],
      desc: "Kopi Arabica dari lereng Megamendung dengan metode pengolahan Yellow Honey. Lapisan lendir manis buah kopi dibiarkan mengering bersama bijinya, menghasilkan rasa manis alami madu dipadu dengan keasaman jeruk yang segar.",
      image: "images/yellow_honey.jpg"
    },
    {
      id: "P-002",
      name: "Puncak Winey Anaerobic",
      price: 98000,
      roast: "Light",
      process: "Anaerobic",
      notes: ["Red Wine", "Mixed Berries", "Cocoa", "Silky Body"],
      desc: "Diproses secara anaerobik (tanpa udara) dalam wadah kedap selama 72 jam sebelum dikeringkan. Menghasilkan aroma khas fermentasi anggur merah yang pekat, rasa beri buah yang manis, dan akhir rasa cokelat hitam yang lembut.",
      image: "images/winey_anaerobic.jpg"
    },
    {
      id: "P-003",
      name: "Gunung Geulis Natural",
      price: 65000,
      roast: "Dark",
      process: "Natural",
      notes: ["Dark Chocolate", "Roasted Peanut", "Brown Sugar", "Bold"],
      desc: "Kopi Robusta berkualitas premium dari kawasan Gunung Geulis. Buah kopi disortir ketat kemudian dikeringkan utuh di bawah sinar matahari. Menghasilkan rasa cokelat pekat, body yang tebal, dan aroma kacang panggang yang harum.",
      image: "images/natural_robusta.jpg"
    }
  ],
  farmers: [
    {
      id: "F-001",
      name: "Pak Budianto",
      garden: "Kebun Megamendung Indah",
      altitude: 1200,
      lat: -6.678400,
      lng: 106.927100,
      trees: 1200
    },
    {
      id: "F-002",
      name: "Ibu Siti Rahma",
      garden: "Kebun Gunung Geulis",
      altitude: 1100,
      lat: -6.643200,
      lng: 106.892000,
      trees: 850
    },
    {
      id: "F-003",
      name: "Pak Yusuf",
      garden: "Kebun Pasir Angin",
      altitude: 1300,
      lat: -6.662100,
      lng: 106.901500,
      trees: 1500
    }
  ],
  batches: [
    {
      code: "KMG-2026-001",
      productId: "P-001",
      farmerId: "F-001",
      harvestDate: "2026-05-10",
      processDate: "2026-05-12",
      roastDate: "2026-05-18",
      packageDate: "2026-05-20",
      moisture: 11.2,
      fermentDuration: 36,
      cuppingScore: 86.5,
      roastMaster: "Ahmad Fauzi",
      status: "Kirim",
      volume: 120
    },
    {
      code: "KMG-2026-002",
      productId: "P-002",
      farmerId: "F-003",
      harvestDate: "2026-05-18",
      processDate: "2026-05-20",
      roastDate: "2026-05-27",
      packageDate: "2026-05-29",
      moisture: 10.8,
      fermentDuration: 72,
      cuppingScore: 88.2,
      roastMaster: "Ahmad Fauzi",
      status: "Kirim",
      volume: 90
    },
    {
      code: "KMG-2026-003",
      productId: "P-003",
      farmerId: "F-002",
      harvestDate: "2026-06-02",
      processDate: "2026-06-03",
      roastDate: "2026-06-09",
      packageDate: "2026-06-11",
      moisture: 11.8,
      fermentDuration: 24,
      cuppingScore: 83.5,
      roastMaster: "Yudi Prasetyo",
      status: "Kirim",
      volume: 150
    }
  ]
};

function initDatabase() {
  if (!localStorage.getItem("kopilink_seeded_v2")) {
    localStorage.setItem("kopilink_products", JSON.stringify(SEED_DATA.products));
    localStorage.setItem("kopilink_farmers", JSON.stringify(SEED_DATA.farmers));
    localStorage.setItem("kopilink_batches", JSON.stringify(SEED_DATA.batches));
    localStorage.setItem("kopilink_seeded_v2", "true");
  }
  loadFromLocalStorage();
}

function loadFromLocalStorage() {
  STATE.products = JSON.parse(localStorage.getItem("kopilink_products")) || [];
  STATE.farmers = JSON.parse(localStorage.getItem("kopilink_farmers")) || [];
  STATE.batches = JSON.parse(localStorage.getItem("kopilink_batches")) || [];
}

function saveToLocalStorage(key) {
  if (key === "products") {
    localStorage.setItem("kopilink_products", JSON.stringify(STATE.products));
  } else if (key === "farmers") {
    localStorage.setItem("kopilink_farmers", JSON.stringify(STATE.farmers));
  } else if (key === "batches") {
    localStorage.setItem("kopilink_batches", JSON.stringify(STATE.batches));
  }
}

// ==========================================
// 2. ROUTING ENGINE
// ==========================================
function routeHandler() {
  const hash = window.location.hash || "#/";
  
  // Stop scanner if active and navigating away from Scan
  if (STATE.html5QrScanner && !hash.startsWith("#/scan")) {
    stopScanner();
  }

  // Deactivate all sections
  document.querySelectorAll(".view-section").forEach(sec => sec.classList.remove("active"));
  document.querySelectorAll("nav ul li a").forEach(link => link.classList.remove("active"));

  // Match routes
  if (hash === "#/" || hash === "") {
    document.getElementById("view-home").classList.add("active");
    document.getElementById("nav-home").classList.add("active");
    initHomeView();
  } 
  else if (hash === "#/catalog") {
    document.getElementById("view-catalog").classList.add("active");
    document.getElementById("nav-catalog").classList.add("active");
    initCatalogView();
  } 
  else if (hash.startsWith("#/detail/")) {
    document.getElementById("view-detail").classList.add("active");
    document.getElementById("nav-catalog").classList.add("active");
    const id = hash.replace("#/detail/", "");
    initDetailView(id);
  } 
  else if (hash === "#/scan") {
    document.getElementById("view-scan").classList.add("active");
    document.getElementById("nav-scan").classList.add("active");
    initScanView();
  } 
  else if (hash.startsWith("#/trace/")) {
    document.getElementById("view-trace").classList.add("active");
    document.getElementById("nav-scan").classList.add("active");
    const batchCode = hash.replace("#/trace/", "");
    initTraceView(batchCode);
  } 
  else if (hash.startsWith("#/admin")) {
    document.getElementById("view-admin").classList.add("active");
    document.getElementById("nav-admin").classList.add("active");
    initAdminView();
  }
  
  window.scrollTo(0, 0);
}

// ==========================================
// 3. TOAST NOTIFICATION UTILITY
// ==========================================
function showToast(message, type = "success") {
  const container = document.getElementById("toast-container");
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  
  let icon = '<i class="fa-solid fa-circle-check"></i>';
  if (type === "error") {
    icon = '<i class="fa-solid fa-triangle-exclamation"></i>';
  } else if (type === "info") {
    icon = '<i class="fa-solid fa-circle-info"></i>';
  }

  toast.innerHTML = `${icon} <span>${message}</span>`;
  container.appendChild(toast);

  // Animate out and remove
  setTimeout(() => {
    toast.style.animation = "toastSlideIn 0.3s ease-in reverse forwards";
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// ==========================================
// 4. VIEW LOGIC: HOME VIEW
// ==========================================
function initHomeView() {
  // Setup quick trace listener
  const btn = document.getElementById("home-trace-btn");
  const input = document.getElementById("home-trace-input");
  
  if (btn && input) {
    btn.onclick = () => {
      const code = input.value.trim();
      if (code) {
        window.location.hash = `#/trace/${code}`;
      } else {
        showToast("Masukkan nomor batch terlebih dahulu!", "error");
      }
    };
  }

  // Initialize Leaflet Map on Home Page
  if (STATE.activeHomeMap) {
    STATE.activeHomeMap.remove();
  }

  // Megamendung coordinates center
  const centerLat = -6.662;
  const centerLng = 106.908;
  
  STATE.activeHomeMap = L.map("home-map").setView([centerLat, centerLng], 12);
  
  // Custom nature tile style (OpenStreetMap)
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(STATE.activeHomeMap);

  // Green Leaf Marker Icon
  const greenIcon = L.divIcon({
    html: '<i class="fa-solid fa-location-dot" style="color: #2d6a4f; font-size: 24px;"></i>',
    iconSize: [24, 24],
    iconAnchor: [12, 24],
    popupAnchor: [0, -24],
    className: "custom-map-icon"
  });

  // Plot Farmers on Map
  STATE.farmers.forEach(farmer => {
    const popupContent = `
      <div style="font-family: var(--font-body);">
        <h4 style="color: var(--primary); margin-bottom: 2px;">${farmer.garden}</h4>
        <p style="margin: 0; font-size: 12px;"><strong>Petani:</strong> ${farmer.name}</p>
        <p style="margin: 0; font-size: 12px;"><strong>Ketinggian:</strong> ${farmer.altitude} mdpl</p>
        <p style="margin: 0; font-size: 12px;"><strong>Estimasi Pohon:</strong> ${farmer.trees} batang</p>
      </div>
    `;
    L.marker([farmer.lat, farmer.lng], { icon: greenIcon })
      .addTo(STATE.activeHomeMap)
      .bindPopup(popupContent);
  });

  // Render Homepage Product Catalog Grid
  const homeGrid = document.getElementById("home-catalog-grid");
  if (homeGrid) {
    homeGrid.innerHTML = "";
    STATE.products.slice(0, 3).forEach(p => {
      const card = document.createElement("div");
      card.className = "product-card";
      
      const noteTags = p.notes.map(n => `<span class="note-tag">${n}</span>`).join("");
      const formattedPrice = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(p.price);

      card.innerHTML = `
        <div class="product-image-container">
          <img src="${p.image || 'images/yellow_honey.jpg'}" alt="${p.name}" style="width: 100%; height: 100%; object-fit: cover;">
          <span class="product-tag-badge">${p.process}</span>
        </div>
        <div class="product-info">
          <div class="product-meta">${p.roast} Roast &bull; ${p.process}</div>
          <h3 class="product-title">${p.name}</h3>
          <p class="product-desc">${p.desc.substring(0, 95)}...</p>
          <div class="product-notes">${noteTags}</div>
          <div class="product-footer">
            <div class="product-price">${formattedPrice}</div>
            <a href="#/detail/${p.id}" class="btn btn-outline" style="padding: 8px 16px; font-size: 13px;"><i class="fa-solid fa-eye"></i> Detail</a>
          </div>
        </div>
      `;
      homeGrid.appendChild(card);
    });
  }
}

// ==========================================
// 5. VIEW LOGIC: CATALOG VIEW
// ==========================================
function initCatalogView() {
  const searchInput = document.getElementById("catalog-search");
  const grid = document.getElementById("catalog-grid");
  const empty = document.getElementById("catalog-empty");
  
  // Setup filter event listeners
  searchInput.oninput = filterCatalog;
  document.querySelectorAll('input[name="filter-roast"]').forEach(cb => cb.onchange = filterCatalog);
  document.querySelectorAll('input[name="filter-process"]').forEach(cb => cb.onchange = filterCatalog);
  
  document.getElementById("reset-filters").onclick = () => {
    searchInput.value = "";
    document.querySelectorAll('input[name="filter-roast"]').forEach(cb => cb.checked = false);
    document.querySelectorAll('input[name="filter-process"]').forEach(cb => cb.checked = false);
    filterCatalog();
  };

  renderCatalog(STATE.products);

  function filterCatalog() {
    const q = searchInput.value.toLowerCase().trim();
    
    // Checked roasts
    const roasts = Array.from(document.querySelectorAll('input[name="filter-roast"]:checked')).map(cb => cb.value);
    
    // Checked processes
    const processes = Array.from(document.querySelectorAll('input[name="filter-process"]:checked')).map(cb => cb.value);

    const filtered = STATE.products.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(q) || p.notes.some(n => n.toLowerCase().includes(q));
      const matchRoast = roasts.length === 0 || roasts.includes(p.roast);
      const matchProcess = processes.length === 0 || processes.includes(p.process);
      return matchSearch && matchRoast && matchProcess;
    });

    renderCatalog(filtered);
  }

  function renderCatalog(items) {
    grid.innerHTML = "";
    if (items.length === 0) {
      empty.style.display = "block";
      return;
    }
    empty.style.display = "none";

    items.forEach(p => {
      const card = document.createElement("div");
      card.className = "product-card";
      
      const noteTags = p.notes.map(n => `<span class="note-tag">${n}</span>`).join("");
      const formattedPrice = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(p.price);

      card.innerHTML = `
        <div class="product-image-container">
          <img src="${p.image || 'images/yellow_honey.jpg'}" alt="${p.name}" style="width: 100%; height: 100%; object-fit: cover;">
          <span class="product-tag-badge">${p.process}</span>
        </div>
        <div class="product-info">
          <div class="product-meta">${p.roast} Roast &bull; ${p.process}</div>
          <h3 class="product-title">${p.name}</h3>
          <p class="product-desc">${p.desc.substring(0, 95)}...</p>
          <div class="product-notes">${noteTags}</div>
          <div class="product-footer">
            <div class="product-price">${formattedPrice}</div>
            <a href="#/detail/${p.id}" class="btn btn-outline" style="padding: 8px 16px; font-size: 13px;"><i class="fa-solid fa-eye"></i> Detail</a>
          </div>
        </div>
      `;
      grid.appendChild(card);
    });
  }
}

// ==========================================
// 6. VIEW LOGIC: PRODUCT DETAIL
// ==========================================
function initDetailView(id) {
  const container = document.getElementById("product-detail-content");
  const p = STATE.products.find(item => item.id === id);

  if (!p) {
    container.innerHTML = `
      <div class="not-found-container" style="grid-column: span 2;">
        <i class="fa-solid fa-magnifying-glass"></i>
        <h2>Produk Tidak Ditemukan</h2>
        <p>Maaf, produk kopi yang Anda cari tidak tersedia.</p>
        <a href="#/catalog" class="btn btn-primary">Lihat Semua Kopi</a>
      </div>
    `;
    return;
  }

  // Get active batch for this product (most recent)
  const productBatches = STATE.batches.filter(b => b.productId === p.id);
  const activeBatch = productBatches.length > 0 ? productBatches[productBatches.length - 1] : null;

  const formattedPrice = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(p.price);
  const notesTags = p.notes.map(n => `<span class="note-tag" style="font-size: 13px; padding: 4px 12px; border-radius: 6px;">${n}</span>`).join("");

  let batchSectionHtml = `
    <div style="background-color: #fff9e6; border: 1.5px solid #ffe8cc; border-radius: var(--radius-md); padding: 20px; display: flex; align-items: center; justify-content: space-between;">
      <div>
        <h5 style="color: var(--secondary); font-size: 12px; margin-bottom: 2px;">STATUS TRACEABILITY</h5>
        <p style="font-size: 13.5px; color: var(--text-muted);">Belum ada batch pengiriman aktif terdaftar untuk produk ini.</p>
      </div>
    </div>
  `;

  if (activeBatch) {
    batchSectionHtml = `
      <div style="background-color: var(--primary-ultra-light); border: 1.5px solid #d8ebd6; border-radius: var(--radius-md); padding: 20px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 16px;">
        <div>
          <h5 style="color: var(--primary-light); font-size: 11px; text-transform: uppercase; font-weight: 700; letter-spacing: 0.5px; margin-bottom: 4px;">KETERSEDIAAN BATCH AKTIF</h5>
          <p style="font-size: 14px; font-weight: 600; color: var(--text-main); margin-bottom: 2px;">Batch: <span style="font-family: monospace;">${activeBatch.code}</span></p>
          <p style="font-size: 12.5px; color: var(--text-muted);">Skor Cupping: <strong>${activeBatch.cuppingScore}/100</strong> &bull; Roast Date: ${activeBatch.roastDate}</p>
        </div>
        <a href="#/trace/${activeBatch.code}" class="btn btn-primary"><i class="fa-solid fa-route"></i> Lacak Batch Ini</a>
      </div>
    `;
  }

  container.innerHTML = `
    <div class="detail-gallery">
      <img src="${p.image || 'images/yellow_honey.jpg'}" alt="${p.name}" style="width: 100%; height: 100%; object-fit: cover;">
      <span class="detail-badge">${p.process} Process</span>
    </div>
    
    <div class="detail-content">
      <div class="detail-meta-top">${p.roast} Roast &bull; Specialty Grade</div>
      <h1>${p.name}</h1>
      <div class="detail-price">${formattedPrice} <span style="font-size: 14px; color: var(--text-muted); font-weight: normal;">/ kemasan 250 gram</span></div>
      
      <p class="detail-desc">${p.desc}</p>
      
      <div style="margin-bottom: 30px;">
        <h4 style="font-size: 14px; margin-bottom: 12px; color: var(--text-main);">Profil Catatan Rasa</h4>
        <div class="product-notes">${notesTags}</div>
      </div>

      <div class="specs-grid">
        <div class="spec-item">
          <h5>Tingkat Penyangraian</h5>
          <p>${p.roast}</p>
        </div>
        <div class="spec-item">
          <h5>Asal Daerah</h5>
          <p>Megamendung, Bogor</p>
        </div>
        <div class="spec-item">
          <h5>Pengolahan</h5>
          <p>${p.process}</p>
        </div>
        <div class="spec-item">
          <h5>Kemasan</h5>
          <p>Drip / Biji Panggang</p>
        </div>
      </div>
      
      ${batchSectionHtml}
    </div>
  `;
}

// ==========================================
// 7. VIEW LOGIC: SCAN QR VIEW
// ==========================================
function initScanView() {
  document.getElementById("start-scan-btn").onclick = startScanner;
  document.getElementById("stop-scan-btn").onclick = stopScanner;
  
  document.getElementById("submit-batch-btn").onclick = () => {
    const input = document.getElementById("manual-batch-input").value.trim();
    if (input) {
      window.location.hash = `#/trace/${input}`;
    } else {
      showToast("Tolong masukkan kode batch valid!", "error");
    }
  };
}

function startScanner() {
  document.getElementById("scanner-placeholder").style.display = "none";
  document.getElementById("reader").style.display = "block";
  document.getElementById("scanner-controls").style.display = "flex";

  STATE.html5QrScanner = new Html5Qrcode("reader");
  
  STATE.html5QrScanner.start(
    { facingMode: "environment" },
    {
      fps: 10,
      qrbox: { width: 250, height: 250 }
    },
    (decodedText) => {
      // Handle success
      stopScanner();
      
      // Check if code contains url hash
      let batch = decodedText.trim();
      if (batch.includes("#/trace/")) {
        batch = batch.split("#/trace/")[1];
      } else if (batch.includes("trace/")) {
        batch = batch.split("trace/")[1];
      }
      
      showToast("Berhasil memindai kode QR!", "success");
      window.location.hash = `#/trace/${batch}`;
    },
    () => {
      // Silent error handler (avoid flooding console with warnings)
    }
  ).catch(err => {
    showToast("Gagal mengakses kamera: " + err, "error");
    stopScanner();
  });
}

function stopScanner() {
  if (STATE.html5QrScanner) {
    STATE.html5QrScanner.stop().then(() => {
      STATE.html5QrScanner = null;
      document.getElementById("scanner-placeholder").style.display = "flex";
      document.getElementById("reader").style.display = "none";
      document.getElementById("scanner-controls").style.display = "none";
    }).catch(err => {
      console.error(err);
      STATE.html5QrScanner = null;
      document.getElementById("scanner-placeholder").style.display = "flex";
      document.getElementById("reader").style.display = "none";
      document.getElementById("scanner-controls").style.display = "none";
    });
  }
}

// ==========================================
// 8. VIEW LOGIC: TRACEABILITY RESULT VIEW
// ==========================================
function initTraceView(batchCode) {
  const container = document.getElementById("trace-result-container");
  const batch = STATE.batches.find(b => b.code.toUpperCase() === batchCode.toUpperCase());

  if (!batch) {
    container.innerHTML = `
      <div class="container" style="padding-top: 40px;">
        <a href="#/scan" class="btn btn-text" style="margin-bottom: 24px; padding-left: 0;">
          <i class="fa-solid fa-arrow-left"></i> Kembali ke Pemindai
        </a>
        <div class="not-found-container">
          <i class="fa-solid fa-triangle-exclamation"></i>
          <h2>Kode Batch Tidak Ditemukan</h2>
          <p>Maaf, kode batch <strong style="font-family: monospace;">${batchCode}</strong> tidak terdaftar dalam database ketertelusuran KOPILINK Megamendung.</p>
          <a href="#/scan" class="btn btn-primary" style="margin-top: 15px;"><i class="fa-solid fa-rotate-left"></i> Pindai Ulang</a>
        </div>
      </div>
    `;
    return;
  }

  const product = STATE.products.find(p => p.id === batch.productId);
  const farmer = STATE.farmers.find(f => f.id === batch.farmerId);

  // Format Dates nicely
  const formatDate = dStr => {
    const d = new Date(dStr);
    return d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  };

  // Compile Trace timeline
  container.innerHTML = `
    <!-- Header Banner -->
    <div class="trace-header-banner">
      <div class="container">
        <a href="#/scan" class="btn btn-text" style="color: rgba(255,255,255,0.7); margin-bottom: 16px; padding-left: 0;">
          <i class="fa-solid fa-arrow-left"></i> Kembali
        </a>
        <h1 style="color:#ffffff">${product ? product.name : "Kopi Megamendung"}</h1>
        <div class="batch-badge">BATCH CODE: ${batch.code}</div>
      </div>
    </div>

    <!-- Main Trace Grid -->
    <div class="container trace-layout-grid">
      <!-- Left Column: Timeline -->
      <div class="trace-journey-card">
        <h2><i class="fa-solid fa-route" style="color: var(--primary-light);"></i> Riwayat Rantai Pasok Kopi</h2>
        
        <div class="timeline-vertical">
          
          <!-- Step 1: Panen -->
          <div class="timeline-step active">
            <div class="timeline-node">1</div>
            <div class="timeline-step-header">
              <span class="timeline-title">Pemanenan & Pemilihan Buah Merah</span>
              <span class="timeline-date">${formatDate(batch.harvestDate)}</span>
            </div>
            <div class="timeline-body">
              <p>Buah kopi (cherry) matang merah dipetik secara selektif oleh <strong>${farmer ? farmer.name : "Mitra Petani"}</strong> di kebun.</p>
              <div class="timeline-data-grid">
                <div class="timeline-data-item">
                  <span>Nama Kebun</span>
                  <strong>${farmer ? farmer.garden : "-"}</strong>
                </div>
                <div class="timeline-data-item">
                  <span>Ketinggian Kebun</span>
                  <strong>${farmer ? farmer.altitude : "-"} mdpl</strong>
                </div>
              </div>
            </div>
          </div>

          <!-- Step 2: Pengolahan Pasca Panen -->
          <div class="timeline-step active">
            <div class="timeline-node">2</div>
            <div class="timeline-step-header">
              <span class="timeline-title">Pemrosesan Pasca Panen</span>
              <span class="timeline-date">${formatDate(batch.processDate)}</span>
            </div>
            <div class="timeline-body">
              <p>Biji ceri kopi diolah menggunakan metode pemrosesan <strong>${product ? product.process : "-"}</strong> untuk mengeluarkan cita rasa khas.</p>
              <div class="timeline-data-grid">
                <div class="timeline-data-item">
                  <span>Kadar Air Biji Hijau</span>
                  <strong>${batch.moisture}%</strong>
                </div>
                <div class="timeline-data-item">
                  <span>Waktu Fermentasi</span>
                  <strong>${batch.fermentDuration} Jam</strong>
                </div>
              </div>
            </div>
          </div>

          <!-- Step 3: Roasting -->
          <div class="timeline-step active">
            <div class="timeline-node">3</div>
            <div class="timeline-step-header">
              <span class="timeline-title">Penyangraian (Roasting)</span>
              <span class="timeline-date">${formatDate(batch.roastDate)}</span>
            </div>
            <div class="timeline-body">
              <p>Biji kopi sangrai (roasted beans) diselesaikan dengan tingkat sangrai <strong>${product ? product.roast : "-"}</strong> oleh Roast Master berlisensi.</p>
              <div class="timeline-data-grid">
                <div class="timeline-data-item">
                  <span>Profil Roasting</span>
                  <strong>${product ? product.roast : "-"} Roast</strong>
                </div>
                <div class="timeline-data-item">
                  <span>Roast Master</span>
                  <strong>${batch.roastMaster}</strong>
                </div>
              </div>
            </div>
          </div>

          <!-- Step 4: QC & Packaging -->
          <div class="timeline-step active">
            <div class="timeline-node">4</div>
            <div class="timeline-step-header">
              <span class="timeline-title">Uji Kualitas & Pengemasan</span>
              <span class="timeline-date">${formatDate(batch.packageDate)}</span>
            </div>
            <div class="timeline-body">
              <p>Prosedur cupping dilakukan untuk menjamin cita rasa optimal dan dilanjutkan dengan pengemasan kedap udara.</p>
              <div class="timeline-data-grid">
                <div class="timeline-data-item">
                  <span>Skor Cupping (SCA)</span>
                  <strong style="color: var(--accent); font-size: 15px;">${batch.cuppingScore} / 100</strong>
                </div>
                <div class="timeline-data-item">
                  <span>Jenis Kemasan</span>
                  <strong>Kemasan Valve 250g</strong>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      <!-- Right Column: Sidebar Map & Info -->
      <div class="trace-details-sidebar">
        <!-- Leaflet Map showing logistics nodes -->
        <div class="trace-map-card">
          <h3><i class="fa-solid fa-map-location-dot" style="color: var(--primary-light);"></i> Pemetaan Rantai Pasok</h3>
          <div id="trace-map" class="trace-map-container"></div>
        </div>

        <!-- Product Specs Overview -->
        <div class="product-summary-card">
          <h3><i class="fa-solid fa-circle-info" style="color: var(--secondary);"></i> Ringkasan Teknis Kopi</h3>
          
          <div class="summary-row">
            <span class="summary-label">Varietas</span>
            <span class="summary-value">${product ? (product.process === "Natural" ? "Fine Robusta" : "Sigarar Utang & Kartika") : "Arabica"}</span>
          </div>
          <div class="summary-row">
            <span class="summary-label">Pengolahan</span>
            <span class="summary-value">${product ? product.process : "-"}</span>
          </div>
          <div class="summary-row">
            <span class="summary-label">Tingkat Sangrai</span>
            <span class="summary-value">${product ? product.roast : "-"}</span>
          </div>
          <div class="summary-row">
            <span class="summary-label">Lokasi Kebun</span>
            <span class="summary-value">${farmer ? farmer.garden : "-"}</span>
          </div>
          <div class="summary-row">
            <span class="summary-label">Skor Cupping</span>
            <span class="summary-value" style="color: var(--accent); font-size: 15px;">${batch.cuppingScore}</span>
          </div>
        </div>
      </div>
    </div>
  `;

  // Draw Leaflet Map for Trace
  setTimeout(() => {
    if (STATE.activeTraceMap) {
      STATE.activeTraceMap.remove();
    }

    if (!farmer) return;

    // Set Roastery coordinate and Hub coordinate close to Megamendung
    const roasteryCoord = [-6.6521, 106.9110];
    const hubCoord = [-6.6380, 106.8810];
    const farmCoord = [farmer.lat, farmer.lng];

    // Create Map
    STATE.activeTraceMap = L.map("trace-map").setView(farmCoord, 12);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(STATE.activeTraceMap);

    // Create Div Icons for Map Markers
    const farmIcon = L.divIcon({
      html: '<i class="fa-solid fa-basket-shopping" style="color: #2d6a4f; font-size: 20px;"></i>',
      iconSize: [20, 20],
      iconAnchor: [10, 20],
      popupAnchor: [0, -20],
      className: "custom-map-icon"
    });

    const roasteryIcon = L.divIcon({
      html: '<i class="fa-solid fa-fire" style="color: #6f4e37; font-size: 20px;"></i>',
      iconSize: [20, 20],
      iconAnchor: [10, 20],
      popupAnchor: [0, -20],
      className: "custom-map-icon"
    });

    const hubIcon = L.divIcon({
      html: '<i class="fa-solid fa-box-open" style="color: #c9184a; font-size: 20px;"></i>',
      iconSize: [20, 20],
      iconAnchor: [10, 20],
      popupAnchor: [0, -20],
      className: "custom-map-icon"
    });

    // Add Markers
    L.marker(farmCoord, { icon: farmIcon })
      .addTo(STATE.activeTraceMap)
      .bindPopup(`<strong>Kebun Asal:</strong> ${farmer.garden}`);

    L.marker(roasteryCoord, { icon: roasteryIcon })
      .addTo(STATE.activeTraceMap)
      .bindPopup(`<strong>Penyangraian:</strong> Megamendung Roastery`);

    L.marker(hubCoord, { icon: hubIcon })
      .addTo(STATE.activeTraceMap)
      .bindPopup(`<strong>Pusat Pengemasan & Outlet KOPILINK</strong>`);

    // Draw Polyline journey
    const journeyLine = L.polyline([farmCoord, roasteryCoord, hubCoord], {
      color: "#2d6a4f",
      dashArray: "6, 6",
      weight: 3
    }).addTo(STATE.activeTraceMap);

    // Zoom map to fit path bounds
    STATE.activeTraceMap.fitBounds(journeyLine.getBounds(), { padding: [30, 30] });

  }, 100);
}

// ==========================================
// 9. VIEW LOGIC: ADMIN DASHBOARD VIEW
// ==========================================
function initAdminView() {
  // Tab Switching
  document.querySelectorAll(".admin-nav-item").forEach(item => {
    item.onclick = () => {
      document.querySelectorAll(".admin-nav-item").forEach(i => i.classList.remove("active"));
      item.classList.add("active");
      
      const targetPanel = item.getAttribute("data-target");
      document.querySelectorAll(".admin-panel").forEach(p => p.classList.remove("active"));
      document.getElementById(targetPanel).classList.add("active");
      
      // Sub view rendering
      if (targetPanel === "admin-overview") {
        renderAdminOverview();
      } else if (targetPanel === "admin-batches") {
        renderAdminBatches();
      } else if (targetPanel === "admin-products") {
        renderAdminProducts();
      } else if (targetPanel === "admin-farmers") {
        renderAdminFarmers();
      } else if (targetPanel === "admin-qr") {
        renderAdminQrPanel();
      }
    };
  });

  // Action Button Listeners for adding new elements
  document.getElementById("admin-add-product-btn").onclick = () => openProductModal();
  document.getElementById("admin-add-farmer-btn").onclick = () => openFarmerModal();
  document.getElementById("admin-add-batch-btn").onclick = () => openBatchModal();

  // Form submits Interception
  document.getElementById("form-product").onsubmit = submitProductForm;
  document.getElementById("form-farmer").onsubmit = submitFarmerForm;
  document.getElementById("form-batch").onsubmit = submitBatchForm;

  // Initialize first view
  renderAdminOverview();
}

function renderAdminOverview() {
  // Statistics counters
  document.getElementById("stat-total-batches").textContent = STATE.batches.length;
  document.getElementById("stat-total-products").textContent = STATE.products.length;
  document.getElementById("stat-total-farmers").textContent = STATE.farmers.length;
  
  const cuppingScores = STATE.batches.map(b => Number(b.cuppingScore));
  const avgCupping = cuppingScores.length > 0 ? (cuppingScores.reduce((a, b) => a + b, 0) / cuppingScores.length).toFixed(1) : "0.0";
  document.getElementById("stat-avg-cupping").textContent = avgCupping;

  // Setup/Reload Chart.js
  initAdminCharts();
}

function initAdminCharts() {
  // 1. Production Volume Chart
  const productionCtx = document.getElementById("chart-production-volume").getContext("2d");
  if (STATE.productionChart) STATE.productionChart.destroy();
  
  // Aggregate volume by month
  const volumeData = {};
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  
  STATE.batches.forEach(b => {
    const harvestDate = new Date(b.harvestDate);
    const monthIndex = harvestDate.getMonth();
    const monthStr = monthNames[monthIndex];
    volumeData[monthStr] = (volumeData[monthStr] || 0) + Number(b.volume);
  });

  // Sort months based on order
  const labels = monthNames.filter(m => volumeData[m] !== undefined);
  const data = labels.map(m => volumeData[m]);

  STATE.productionChart = new Chart(productionCtx, {
    type: "bar",
    data: {
      labels: labels.length > 0 ? labels : ["Mei", "Jun"],
      datasets: [{
        label: "Volume Panen Kopi (Kg)",
        data: data.length > 0 ? data : [210, 150],
        backgroundColor: "#2d6a4f",
        borderRadius: 4,
        maxBarThickness: 35
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: "rgba(0, 0, 0, 0.04)" }
        },
        x: { grid: { display: false } }
      },
      plugins: { legend: { display: false } }
    }
  });

  // 2. Variety Distribution Chart
  const varietyCtx = document.getElementById("chart-varieties-distribution").getContext("2d");
  if (STATE.varietyChart) STATE.varietyChart.destroy();

  const processCounts = {};
  STATE.products.forEach(p => {
    processCounts[p.process] = (processCounts[p.process] || 0) + 1;
  });

  const varietyLabels = Object.keys(processCounts);
  const varietyData = Object.values(processCounts);

  STATE.varietyChart = new Chart(varietyCtx, {
    type: "doughnut",
    data: {
      labels: varietyLabels.length > 0 ? varietyLabels : ["Honey", "Anaerobic", "Natural"],
      datasets: [{
        data: varietyData.length > 0 ? varietyData : [1, 1, 1],
        backgroundColor: ["#8c7853", "#1b4332", "#c9184a", "#6f4e37"],
        borderWidth: 2,
        borderColor: "#ffffff"
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
          labels: { boxWidth: 12, font: { family: "Inter", size: 12 } }
        }
      },
      cutout: "70%"
    }
  });
}

// Render Products Table
function renderAdminProducts() {
  const tbody = document.getElementById("admin-products-table-body");
  tbody.innerHTML = "";

  STATE.products.forEach(p => {
    const formattedPrice = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(p.price);
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td style="font-family: monospace; font-weight: 600;">${p.id}</td>
      <td><strong>${p.name}</strong></td>
      <td>${p.roast}</td>
      <td>${p.process}</td>
      <td>${formattedPrice}</td>
      <td>${p.notes.map(n => `<span class="note-tag">${n}</span>`).join(" ")}</td>
      <td class="admin-actions-cell">
        <button class="btn-icon" title="Edit" onclick="openProductModal('${p.id}')"><i class="fa-solid fa-pen"></i></button>
        <button class="btn-icon delete" title="Hapus" onclick="deleteProduct('${p.id}')"><i class="fa-solid fa-trash"></i></button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// Render Farmers Table
function renderAdminFarmers() {
  const tbody = document.getElementById("admin-farmers-table-body");
  tbody.innerHTML = "";

  STATE.farmers.forEach(f => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td style="font-family: monospace; font-weight: 600;">${f.id}</td>
      <td><strong>${f.name}</strong></td>
      <td>${f.garden}</td>
      <td>${f.altitude} mdpl</td>
      <td style="font-size: 12px; font-family: monospace; color: var(--text-muted);">${f.lat.toFixed(5)}, ${f.lng.toFixed(5)}</td>
      <td>${f.trees}</td>
      <td class="admin-actions-cell">
        <button class="btn-icon" title="Edit" onclick="openFarmerModal('${f.id}')"><i class="fa-solid fa-pen"></i></button>
        <button class="btn-icon delete" title="Hapus" onclick="deleteFarmer('${f.id}')"><i class="fa-solid fa-trash"></i></button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// Render Batches Table
function renderAdminBatches() {
  const tbody = document.getElementById("admin-batches-table-body");
  tbody.innerHTML = "";

  // Helper for batch status pills style
  const getStatusColor = status => {
    if (status === "Panen") return "background: #fff3cd; color: #856404; border: 1px solid #ffeeba;";
    if (status === "Proses") return "background: #e2e3e5; color: #383d41; border: 1px solid #d6d8db;";
    if (status === "Sangrai") return "background: #cce5ff; color: #004085; border: 1px solid #b8daff;";
    if (status === "Kemas") return "background: #d4edda; color: #155724; border: 1px solid #c3e6cb;";
    return "background: var(--primary-ultra-light); color: var(--primary); border: 1px solid #c3e6cb;";
  };

  const getStatusLabel = status => {
    if (status === "Panen") return "Dipanen";
    if (status === "Proses") return "Diolah";
    if (status === "Sangrai") return "Disangrai";
    if (status === "Kemas") return "QC & Dikemas";
    return "Siap Jual";
  };

  STATE.batches.forEach(b => {
    const product = STATE.products.find(p => p.id === b.productId);
    const farmer = STATE.farmers.find(f => f.id === b.farmerId);
    
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td style="font-family: monospace; font-weight: 700; color: var(--primary);">${b.code}</td>
      <td><strong>${product ? product.name : "N/A"}</strong></td>
      <td>${farmer ? farmer.name : "N/A"}<br><span style="font-size:12px; color:var(--text-muted);">${farmer ? farmer.garden : ""}</span></td>
      <td>${b.harvestDate}</td>
      <td><strong style="color: var(--accent);">${b.cuppingScore}</strong></td>
      <td><span style="font-size: 11.5px; padding: 4px 10px; border-radius: 20px; font-weight:600; ${getStatusColor(b.status)}">${getStatusLabel(b.status)}</span></td>
      <td class="admin-actions-cell">
        <button class="btn-icon" title="Edit" onclick="openBatchModal('${b.code}')"><i class="fa-solid fa-pen"></i></button>
        <button class="btn-icon delete" title="Hapus" onclick="deleteBatch('${b.code}')"><i class="fa-solid fa-trash"></i></button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

// ==========================================
// 10. MODAL FORM OPEN/SUBMIT HANDLERS
// ==========================================

// Global Modal handlers (accessible inside onclick attributes)
window.openModal = function(id) {
  const modal = document.getElementById(id);
  modal.classList.add("active");
};

window.closeModal = function(id) {
  const modal = document.getElementById(id);
  modal.classList.remove("active");
};

// PRODUCT MODAL
window.openProductModal = function(id = null) {
  const form = document.getElementById("form-product");
  form.reset();
  
  if (id) {
    const p = STATE.products.find(prod => prod.id === id);
    document.getElementById("modal-product-title").textContent = "Edit Detail Produk";
    document.getElementById("form-product-id").value = p.id;
    document.getElementById("prod-name").value = p.name;
    document.getElementById("prod-price").value = p.price;
    document.getElementById("prod-roast").value = p.roast;
    document.getElementById("prod-process").value = p.process;
    document.getElementById("prod-notes").value = p.notes.join(", ");
    document.getElementById("prod-desc").value = p.desc;
  } else {
    document.getElementById("modal-product-title").textContent = "Tambah Produk Baru";
    document.getElementById("form-product-id").value = "";
  }
  
  openModal("modal-product");
};

function submitProductForm(e) {
  e.preventDefault();
  const idInput = document.getElementById("form-product-id").value;
  const name = document.getElementById("prod-name").value.trim();
  const price = Number(document.getElementById("prod-price").value);
  const roast = document.getElementById("prod-roast").value;
  const process = document.getElementById("prod-process").value;
  const notes = document.getElementById("prod-notes").value.split(",").map(n => n.trim()).filter(n => n.length > 0);
  const desc = document.getElementById("prod-desc").value.trim();

  if (idInput) {
    // Edit Mode
    const index = STATE.products.findIndex(prod => prod.id === idInput);
    if (index !== -1) {
      const existingImage = STATE.products[index].image || "images/yellow_honey.jpg";
      STATE.products[index] = { id: idInput, name, price, roast, process, notes, desc, image: existingImage };
      showToast("Produk berhasil diubah!", "success");
    }
  } else {
    // Create Mode
    const newId = "P-" + String(STATE.products.length + 1).padStart(3, "0");
    STATE.products.push({ id: newId, name, price, roast, process, notes, desc, image: "images/yellow_honey.jpg" });
    showToast("Produk baru berhasil ditambahkan!", "success");
  }

  saveToLocalStorage("products");
  closeModal("modal-product");
  renderAdminProducts();
}

window.deleteProduct = function(id) {
  if (confirm("Apakah Anda yakin ingin menghapus produk ini? Semua data batch terhubung akan kehilangan link produk.")) {
    STATE.products = STATE.products.filter(p => p.id !== id);
    saveToLocalStorage("products");
    showToast("Produk dihapus.", "info");
    renderAdminProducts();
  }
};

// FARMER MODAL
window.openFarmerModal = function(id = null) {
  const form = document.getElementById("form-farmer");
  form.reset();

  if (id) {
    const f = STATE.farmers.find(farm => farm.id === id);
    document.getElementById("modal-farmer-title").textContent = "Edit Detail Petani";
    document.getElementById("form-farmer-id").value = f.id;
    document.getElementById("farm-name").value = f.name;
    document.getElementById("farm-garden").value = f.garden;
    document.getElementById("farm-altitude").value = f.altitude;
    document.getElementById("farm-trees").value = f.trees;
    document.getElementById("farm-lat").value = f.lat;
    document.getElementById("farm-lng").value = f.lng;
  } else {
    document.getElementById("modal-farmer-title").textContent = "Tambah Mitra Petani Baru";
    document.getElementById("form-farmer-id").value = "";
  }

  openModal("modal-farmer");
};

function submitFarmerForm(e) {
  e.preventDefault();
  const idInput = document.getElementById("form-farmer-id").value;
  const name = document.getElementById("farm-name").value.trim();
  const garden = document.getElementById("farm-garden").value.trim();
  const altitude = Number(document.getElementById("farm-altitude").value);
  const trees = Number(document.getElementById("farm-trees").value);
  const lat = Number(document.getElementById("farm-lat").value);
  const lng = Number(document.getElementById("farm-lng").value);

  if (idInput) {
    // Edit Mode
    const index = STATE.farmers.findIndex(farm => farm.id === idInput);
    if (index !== -1) {
      STATE.farmers[index] = { id: idInput, name, garden, altitude, trees, lat, lng };
      showToast("Data petani berhasil diperbarui!", "success");
    }
  } else {
    // Create Mode
    const newId = "F-" + String(STATE.farmers.length + 1).padStart(3, "0");
    STATE.farmers.push({ id: newId, name, garden, altitude, trees, lat, lng });
    showToast("Mitra petani baru berhasil ditambahkan!", "success");
  }

  saveToLocalStorage("farmers");
  closeModal("modal-farmer");
  renderAdminFarmers();
}

window.deleteFarmer = function(id) {
  if (confirm("Apakah Anda yakin ingin menghapus data petani ini?")) {
    STATE.farmers = STATE.farmers.filter(f => f.id !== id);
    saveToLocalStorage("farmers");
    showToast("Data petani dihapus.", "info");
    renderAdminFarmers();
  }
};

// BATCH MODAL
window.openBatchModal = function(code = null) {
  const form = document.getElementById("form-batch");
  form.reset();

  // Populate products select
  const productSelect = document.getElementById("batch-product");
  productSelect.innerHTML = STATE.products.map(p => `<option value="${p.id}">${p.name} (${p.process})</option>`).join("");

  // Populate farmers select
  const farmerSelect = document.getElementById("batch-farmer");
  farmerSelect.innerHTML = STATE.farmers.map(f => `<option value="${f.id}">${f.name} - ${f.garden}</option>`).join("");

  if (code) {
    const b = STATE.batches.find(bat => bat.code === code);
    document.getElementById("modal-batch-title").textContent = "Edit Detail Batch";
    document.getElementById("form-batch-code").value = b.code;
    document.getElementById("batch-product").value = b.productId;
    document.getElementById("batch-farmer").value = b.farmerId;
    document.getElementById("batch-harvest-date").value = b.harvestDate;
    document.getElementById("batch-process-date").value = b.processDate;
    document.getElementById("batch-roast-date").value = b.roastDate;
    document.getElementById("batch-package-date").value = b.packageDate;
    document.getElementById("batch-moisture").value = b.moisture;
    document.getElementById("batch-ferment").value = b.fermentDuration;
    document.getElementById("batch-cupping").value = b.cuppingScore;
    document.getElementById("batch-roaster").value = b.roastMaster;
    document.getElementById("batch-status").value = b.status;
    document.getElementById("batch-volume").value = b.volume;
  } else {
    document.getElementById("modal-batch-title").textContent = "Tambah Batch Produksi Baru";
    document.getElementById("form-batch-code").value = "";
    
    // Set default dates to current date
    const today = new Date().toISOString().split("T")[0];
    document.getElementById("batch-harvest-date").value = today;
    document.getElementById("batch-process-date").value = today;
    document.getElementById("batch-roast-date").value = today;
    document.getElementById("batch-package-date").value = today;
  }

  openModal("modal-batch");
};

function submitBatchForm(e) {
  e.preventDefault();
  const codeInput = document.getElementById("form-batch-code").value;
  const productId = document.getElementById("batch-product").value;
  const farmerId = document.getElementById("batch-farmer").value;
  const harvestDate = document.getElementById("batch-harvest-date").value;
  const processDate = document.getElementById("batch-process-date").value;
  const roastDate = document.getElementById("batch-roast-date").value;
  const packageDate = document.getElementById("batch-package-date").value;
  const moisture = Number(document.getElementById("batch-moisture").value);
  const fermentDuration = Number(document.getElementById("batch-ferment").value);
  const cuppingScore = Number(document.getElementById("batch-cupping").value);
  const roastMaster = document.getElementById("batch-roaster").value.trim();
  const status = document.getElementById("batch-status").value;
  const volume = Number(document.getElementById("batch-volume").value);

  if (codeInput) {
    // Edit Mode
    const index = STATE.batches.findIndex(bat => bat.code === codeInput);
    if (index !== -1) {
      STATE.batches[index] = { 
        code: codeInput, productId, farmerId, harvestDate, processDate, 
        roastDate, packageDate, moisture, fermentDuration, cuppingScore, 
        roastMaster, status, volume 
      };
      showToast("Detail batch berhasil diubah!", "success");
    }
  } else {
    // Create Mode
    const year = new Date(harvestDate).getFullYear();
    const batchCount = STATE.batches.filter(b => b.code.startsWith(`KMG-${year}`)).length;
    const newCode = `KMG-${year}-${String(batchCount + 1).padStart(3, "0")}`;

    STATE.batches.push({
      code: newCode, productId, farmerId, harvestDate, processDate,
      roastDate, packageDate, moisture, fermentDuration, cuppingScore,
      roastMaster, status, volume
    });
    showToast(`Batch baru ${newCode} berhasil ditambahkan!`, "success");
  }

  saveToLocalStorage("batches");
  closeModal("modal-batch");
  renderAdminBatches();
}

window.deleteBatch = function(code) {
  if (confirm(`Apakah Anda yakin ingin menghapus data batch ${code}?`)) {
    STATE.batches = STATE.batches.filter(b => b.code !== code);
    saveToLocalStorage("batches");
    showToast(`Batch ${code} dihapus.`, "info");
    renderAdminBatches();
  }
};

// ==========================================
// 11. ADMIN VIEW: QR GENERATOR PANEL
// ==========================================
function renderAdminQrPanel() {
  const select = document.getElementById("qr-select-batch");
  select.innerHTML = '<option value="">-- Pilih Batch --</option>';
  
  STATE.batches.forEach(b => {
    const product = STATE.products.find(p => p.id === b.productId);
    const option = document.createElement("option");
    option.value = b.code;
    option.textContent = `${b.code} - ${product ? product.name : "Kopi"}`;
    select.appendChild(option);
  });

  select.onchange = generateAdminQrCode;
  document.getElementById("qr-label-size").onchange = generateAdminQrCode;

  // Print button listener
  const printBtn = document.getElementById("btn-print-qr");
  printBtn.onclick = () => {
    const canvas = document.querySelector("#qr-canvas-container canvas");
    if (!canvas) return;

    // Open a new blank window, draw image, and trigger browser print dialog
    const win = window.open("", "_blank");
    const dataUrl = canvas.toDataURL();
    
    win.document.write(`
      <html>
      <head>
        <title>Cetak Label QR - ${select.value}</title>
        <style>
          body { display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; font-family: 'Inter', sans-serif; margin: 0; }
          .tag-card { border: 2px solid #1b4332; border-radius: 12px; padding: 30px; text-align: center; width: 320px; }
          .title { font-size: 18px; font-weight: bold; color: #1b4332; margin-top: 15px; }
          .subtitle { font-size: 13px; color: #5c6762; margin-bottom: 5px; }
          .batch { font-family: monospace; font-size: 14px; font-weight: bold; padding: 4px 10px; background: #e8f5e9; color: #2d6a4f; border-radius: 6px; display: inline-block; }
        </style>
      </head>
      <body onload="window.print(); window.close();">
        <div class="tag-card">
          <img src="${dataUrl}" width="220" height="220" />
          <div class="title">KOPILINK Megamendung</div>
          <div class="subtitle">${document.getElementById("qr-preview-batch-title").textContent}</div>
          <div class="batch">${select.value}</div>
        </div>
      </body>
      </html>
    `);
    win.document.close();
  };
}

function generateAdminQrCode() {
  const code = document.getElementById("qr-select-batch").value;
  const size = Number(document.getElementById("qr-label-size").value);
  const container = document.getElementById("qr-canvas-container");
  const printBtn = document.getElementById("btn-print-qr");
  
  if (!code) {
    container.innerHTML = `
      <div class="qr-placeholder">
        <i class="fa-solid fa-qrcode"></i>
        <p>Pilih batch di sebelah kiri untuk menghasilkan pratinjau QR Code</p>
      </div>
    `;
    document.getElementById("qr-preview-batch-title").textContent = "-";
    document.getElementById("qr-preview-batch-code").textContent = "-";
    printBtn.disabled = true;
    return;
  }

  const batch = STATE.batches.find(b => b.code === code);
  const product = STATE.products.find(p => p.id === batch.productId);
  
  document.getElementById("qr-preview-batch-title").textContent = product ? product.name : "Kopi Specialty";
  document.getElementById("qr-preview-batch-code").textContent = batch.code;
  printBtn.disabled = false;

  // Construct dynamic SPA link for the QR
  const traceUrl = `${window.location.origin}${window.location.pathname}#/trace/${batch.code}`;

  container.innerHTML = "";
  const canvas = document.createElement("canvas");
  container.appendChild(canvas);

  // Generate QR Code on canvas
  QRCode.toCanvas(canvas, traceUrl, {
    width: size,
    margin: 2,
    color: {
      dark: "#1b4332", // Forest green QR blocks matches design palette!
      light: "#ffffff"
    }
  }, function(error) {
    if (error) {
      console.error(error);
      showToast("Gagal menghasilkan kode QR!", "error");
    }
  });
}

// ==========================================
// 12. INITIALIZATION
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  initDatabase();
  routeHandler();
  
  window.addEventListener("hashchange", routeHandler);
});
