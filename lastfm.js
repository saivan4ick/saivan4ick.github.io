const LASTFM_API_KEY = "a6b6e87cf0db994a58047c8a7a9519ba";
const LASTFM_USERNAME = "saivan4ick";
const LASTFM_URL = `https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&format=json&extended=true&api_key=${LASTFM_API_KEY}&limit=1&user=${LASTFM_USERNAME}`;

const DEFAULT_COVER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 24 24' fill='none' stroke='%238ba0ff' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M9 18V5l12-2v13'%3E%3C/path%3E%3Ccircle cx='6' cy='18' r='3'%3E%3C/circle%3E%3Ccircle cx='18' cy='16' r='3'%3E%3C/circle%3E%3C/svg%3E";

async function fetchLastFmTrack() {
  try {
    const response = await fetch(LASTFM_URL);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();

    if (!data.recenttracks || !data.recenttracks.track || data.recenttracks.track.length === 0) {
      return;
    }

    const lastTrack = data.recenttracks.track[0];
    const trackName = lastTrack.name || "Неизвестный трек";
    const trackUrl = lastTrack.url || `https://www.last.fm/user/${LASTFM_USERNAME}`;

    const artistName = (typeof lastTrack.artist === "object" ? lastTrack.artist.name : lastTrack.artist) || "Неизвестный исполнитель";
    const artistUrl = (lastTrack.artist && lastTrack.artist.url) ? lastTrack.artist.url : `https://www.last.fm/user/${LASTFM_USERNAME}`;

    const isNowPlaying = Boolean(lastTrack["@attr"] && lastTrack["@attr"].nowplaying === "true");
    const isLoved = lastTrack.loved === "1";

    let timeText = "";
    if (isNowPlaying) {
      timeText = "Сейчас играет";
    } else if (lastTrack.date && lastTrack.date["#text"]) {
      timeText = lastTrack.date["#text"];
    } else if (lastTrack.date && lastTrack.date.uts) {
      const date = new Date(parseInt(lastTrack.date.uts, 10) * 1000);
      timeText = date.toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    }

    let coverUrl = DEFAULT_COVER;
    if (lastTrack.image && Array.isArray(lastTrack.image)) {
      const foundImg = [...lastTrack.image].reverse().find(img => img["#text"] && img["#text"].trim() !== "");
      if (foundImg) {
        coverUrl = foundImg["#text"];
      }
    }

    const coverEl = document.getElementById("lastfm-cover");
    const trackEl = document.getElementById("lastfm-track");
    const artistEl = document.getElementById("lastfm-artist");
    const dateEl = document.getElementById("lastfm-date");
    const heartEl = document.getElementById("lastfm-heart");
    const statusEl = document.getElementById("lastfm-status");
    const widgetEl = document.getElementById("lastfm-widget");

    if (coverEl) {
      coverEl.src = coverUrl;
      coverEl.alt = `${trackName} - ${artistName}`;
    }

    if (trackEl) {
      trackEl.textContent = trackName;
      if (trackEl.tagName.toLowerCase() === "a") {
        trackEl.href = trackUrl;
      }
    }

    if (artistEl) {
      artistEl.textContent = artistName;
      if (artistEl.tagName.toLowerCase() === "a") {
        artistEl.href = artistUrl;
      }
    }

    if (dateEl) {
      if (isNowPlaying) {
        dateEl.innerHTML = '<span class="now-playing-indicator"><span class="pulse-dot"></span>Сейчас играет</span>';
      } else {
        dateEl.textContent = timeText;
      }
    }

    if (heartEl) {
      heartEl.innerHTML = isLoved ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>' : "";
      heartEl.style.display = isLoved ? "inline-block" : "none";
    }

    if (statusEl) {
      statusEl.textContent = isNowPlaying ? "Сейчас играет:" : "Последний трек:";
    }

    if (widgetEl) {
      widgetEl.classList.remove("loading");
      widgetEl.classList.toggle("is-now-playing", isNowPlaying);
    }
  } catch (error) {
    const trackEl = document.getElementById("lastfm-track");
    if (trackEl) trackEl.textContent = "Не удалось загрузить трек";
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    fetchLastFmTrack();
    setInterval(fetchLastFmTrack, 30000);
  });
} else {
  fetchLastFmTrack();
  setInterval(fetchLastFmTrack, 30000);
}
