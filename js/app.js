// ============================================
// 🎵 SPOTIFY CLONE - FRONT-END
// ============================================

// 🔗 Rutas del backend
const apiUrl = "http://localhost:5161/api/music/list";
const songUrl = "http://localhost:5161/api/music";
const uploadUrl = "http://localhost:5161/api/music/upload";


// 🧠 Estado global de canciones
let allSongs = [];

// ============================================
// 📦 CARGAR CANCIONES DESDE LA API
// ============================================
async function fetchSongs() {
  const container = document.getElementById("songs-container");
  container.innerHTML = "<p class='status'>🎧 Cargando canciones...</p>";

  try {
    const response = await fetch(apiUrl);
    if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);

    const songs = await response.json();
    allSongs = songs;

    if (!songs || songs.length === 0) {
      container.innerHTML = "<p class='status'>No hay canciones disponibles.</p>";
      return;
    }

    displaySongs(songs);
  } catch (error) {
    console.error("Error al cargar canciones:", error);
    container.innerHTML = "<p class='status'>❌ Error cargando canciones desde la API.</p>";
  }
}

// ============================================
// 🎨 MOSTRAR CANCIONES EN PANTALLA (sin audio)
// ============================================
function displaySongs(songs) {
  const container = document.getElementById("songs-container");
  container.innerHTML = "";

  songs.forEach(song => {
    const card = document.createElement("div");
    card.className = "song-card";

    const img = document.createElement("img");
    img.src = `data:image/jpeg;base64,${song.imageBase64}`;
    img.alt = `${song.title} cover`;
    card.appendChild(img);

    const title = document.createElement("h3");
    title.textContent = song.title;
    card.appendChild(title);

    const artist = document.createElement("p");
    artist.textContent = song.artist;
    card.appendChild(artist);

    const playBtn = document.createElement("button");
    playBtn.textContent = "▶️ Reproducir";
    playBtn.className = "play-btn";
    playBtn.addEventListener("click", () => loadAndPlay(song.id, playBtn));
    card.appendChild(playBtn);

    container.appendChild(card);
  });
}

// ============================================
// 🎧 CARGAR Y REPRODUCIR CANCIÓN AL HACER CLICK
// ============================================
async function loadAndPlay(id, button) {
  try {
    button.textContent = "⏳ Cargando...";
    button.disabled = true;

    const response = await fetch(`${songUrl}/${id}`);
    if (!response.ok) throw new Error("Error al cargar canción");

    const song = await response.json();

    const player = document.getElementById("player");
    const playerImage = document.getElementById("playerImage");
    const playerTitle = document.getElementById("playerTitle");
    const playerArtist = document.getElementById("playerArtist");
    const audioPlayer = document.getElementById("audioPlayer");

    playerImage.src = `data:image/jpeg;base64,${song.imageBase64}`;
    playerTitle.textContent = song.title;
    playerArtist.textContent = song.artist;
    audioPlayer.src = `data:audio/mpeg;base64,${song.audioBase64}`;
    player.classList.remove("hidden");

    await audioPlayer.play();

    button.textContent = "🎶 Reproduciendo";
  } catch (error) {
    console.error("Error reproduciendo canción:", error);
    button.textContent = "❌ Error";
  } finally {
    setTimeout(() => {
      button.textContent = "▶️ Reproducir";
      button.disabled = false;
    }, 3000);
  }
}

// ============================================
// 🔍 BUSCADOR EN TIEMPO REAL
// ============================================
document.getElementById("searchInput").addEventListener("input", (e) => {
  const query = e.target.value.toLowerCase();

  if (!query) {
    displaySongs(allSongs);
    return;
  }

  const filtered = allSongs.filter(song =>
    song.title.toLowerCase().includes(query) ||
    song.artist.toLowerCase().includes(query)
  );

  const container = document.getElementById("songs-container");

  if (filtered.length === 0) {
    container.innerHTML = "<p class='status'>🔍 No se encontraron canciones.</p>";
  } else {
    displaySongs(filtered);
  }
});

// ============================================
// ⬆️ SUBIR CANCIÓN (versión corregida)
// ============================================
document.getElementById("uploadForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const status = document.getElementById("uploadStatus") || createStatusElement();

  const title = document.getElementById("title").value.trim();
  const artist = document.getElementById("artist").value.trim();
  const image = document.getElementById("image").files[0];
  const audio = document.getElementById("audio").files[0];

  if (!title || !artist || !image || !audio) {
    status.textContent = "⚠️ Completa todos los campos antes de subir.";
    status.style.color = "#ffcc00";
    return;
  }

  const formData = new FormData();
  formData.append("Title", title);
  formData.append("Artist", artist);
  formData.append("Album", ""); // si no tienes campo album, lo dejas vacío
  formData.append("Image", image);
  formData.append("Audio", audio);

  status.textContent = "⏳ Subiendo canción...";
  status.style.color = "#aaa";

  try {
    const response = await fetch("http://localhost:5161/api/music/upload", {
      method: "POST",
      body: formData,
      headers: {
        "Accept": "application/json"
      }
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`HTTP ${response.status}: ${text}`);
    }

    status.textContent = "✅ Canción subida correctamente";
    status.style.color = "#1db954";

    await fetchSongs();
    e.target.reset();
  } catch (error) {
    console.error("Error al subir:", error);
    status.textContent = "❌ Error al subir la canción";
    status.style.color = "#ff4d4d";
  }
});



// Crear elemento de estado si no existe
function createStatusElement() {
  const section = document.getElementById("uploadSection");
  const status = document.createElement("p");
  status.id = "uploadStatus";
  status.className = "status";
  section.appendChild(status);
  return status;
}

// ============================================
// ⚙️ SERVICE WORKER (PWA)
// ============================================
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("service-worker.js")
      .then(() => console.log("✅ Service Worker registrado"))
      .catch(err => console.warn("❌ Error al registrar SW:", err));
  });
}

// ============================================
// 🚀 INICIO
// ============================================
fetchSongs();
