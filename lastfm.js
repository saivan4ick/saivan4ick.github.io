const LASTFM_USERNAME = "saivan4ick";
const LASTFM_PROFILE_URL = `https://www.last.fm/user/${LASTFM_USERNAME}`;
const LASTFM_URL = `https://lastfm-last-played.biancarosa.com.br/${encodeURIComponent(LASTFM_USERNAME)}/latest-song`;
const LASTFM_PLACEHOLDER_HASH = "2a96cbd8b46e442fc41c2b86b821562f";

const DEFAULT_COVER = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 24 24' fill='none' stroke='%238ba0ff' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M9 18V5l12-2v13'%3E%3C/path%3E%3Ccircle cx='6' cy='18' r='3'%3E%3C/circle%3E%3Ccircle cx='18' cy='16' r='3'%3E%3C/circle%3E%3C/svg%3E";

async function fetchLastFmTrack() {
  const coverEl = document.getElementById("lastfm-cover");
  const trackEl = document.getElementById("lastfm-track");
  const artistEl = document.getElementById("lastfm-artist");
  const dateEl = document.getElementById("lastfm-date");
  const heartEl = document.getElementById("lastfm-heart");
  const statusEl = document.getElementById("lastfm-status");
  const widgetEl = document.getElementById("lastfm-widget");

  try {
    const response = await fetch(LASTFM_URL, { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();

    const lastTrack = data && (
      data.track ||
      (data.recenttracks && Array.isArray(data.recenttracks.track)
        ? data.recenttracks.track[0]
        : data.recenttracks && data.recenttracks.track)
    );
    if (!lastTrack) {
      throw new Error("Track data not found");
    }

    const trackName = lastTrack.name || "Неизвестный трек";
    const trackUrl = lastTrack.url || LASTFM_PROFILE_URL;

    const artistName =
      (typeof lastTrack.artist === "object" && lastTrack.artist !== null
        ? lastTrack.artist.name || lastTrack.artist["#text"]
        : lastTrack.artist) || "Неизвестный исполнитель";

    let artistUrl = LASTFM_PROFILE_URL;
    if (lastTrack.artist && typeof lastTrack.artist === "object" && lastTrack.artist.url) {
      artistUrl = lastTrack.artist.url;
    } else if (trackUrl.includes("/_/")) {
      artistUrl = trackUrl.split("/_/")[0];
    } else if (artistName !== "Неизвестный исполнитель") {
      artistUrl = `https://www.last.fm/music/${encodeURIComponent(artistName).replace(/%20/g, "+")}`;
    }

    const isNowPlaying = Boolean(lastTrack["@attr"] && lastTrack["@attr"].nowplaying === "true");
    const isLoved = lastTrack.loved === "1" || lastTrack.loved === true;

    let timeText = "";
    if (isNowPlaying) {
      timeText = "Сейчас играет";
    } else if (lastTrack.date && lastTrack.date.uts) {
      const date = new Date(parseInt(lastTrack.date.uts, 10) * 1000);
      if (!Number.isNaN(date.getTime())) {
        timeText = date.toLocaleString("ru-RU", {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit"
        });
      }
    }
    if (!timeText && lastTrack.date && lastTrack.date["#text"]) {
      timeText = lastTrack.date["#text"];
    }

    let coverUrl = DEFAULT_COVER;
    if (Array.isArray(lastTrack.image)) {
      const foundImg = [...lastTrack.image]
        .reverse()
        .find(img => img && img["#text"] && img["#text"].trim() !== "" && !img["#text"].includes(LASTFM_PLACEHOLDER_HASH));
      if (foundImg) {
        coverUrl = foundImg["#text"];
      }
    }

    if (coverEl) {
      coverEl.onerror = () => {
        if (coverEl.src !== DEFAULT_COVER) {
          coverEl.src = DEFAULT_COVER;
        }
      };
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
      heartEl.style.display = isLoved ? "inline-flex" : "none";
    }

    if (statusEl) {
      statusEl.textContent = isNowPlaying ? "Сейчас играет:" : "Последний трек:";
    }

    if (widgetEl) {
      widgetEl.classList.remove("loading");
      widgetEl.classList.toggle("is-now-playing", isNowPlaying);
    }
  } catch (error) {
    if (widgetEl && widgetEl.classList.contains("loading")) {
      widgetEl.classList.remove("loading", "is-now-playing");
      if (trackEl) {
        trackEl.textContent = "Не удалось загрузить трек";
        if (trackEl.tagName.toLowerCase() === "a") {
          trackEl.href = LASTFM_PROFILE_URL;
        }
      }
    }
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
