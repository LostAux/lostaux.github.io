const MEDIA_ROOT = "public/media";

const featuredFilms = [
  { id: "v14", title: "A Closer Look at UV Dyes", file: "UV_Dye_Promo_[After_Grade_2].mp4", note: "A drop of fluorescent dye travels through the cooling system. Under ultraviolet light, a hidden leak leaves a vivid green trace.", format: "Product spotlight" },
  { id: "v09", title: "The Dye Injector", file: "6891_Promo_FINAL.mp4", note: "A squeeze of the trigger sends a fine measure of dye into the cooling system. The whole gesture fits in the palm of a hand.", format: "Product demonstration" },
  { id: "v15", title: "A Day in the Life of Shipping", file: "Warehouse_Working_[Text].mp4", note: "Fold, seal, lift, repeat. A rhythm takes shape on the warehouse floor as each parcel begins its journey.", format: "Behind the scenes" },
  { id: "v02", title: "Jumper Cables with a Flair", file: "45255_Base.mp4", note: "Red and black cables unwind from a tight coil. Two pairs of steel jaws close around the terminals, carrying a pulse of power from one battery to another.", format: "Product spotlight" },
  { id: "v03", title: "The Art of Leak Detection", file: "5109_Export.mp4", note: "Fine needles sweep across the gauges. A handheld detector follows the faintest trace of escaping refrigerant to its source.", format: "Product spotlight" },
];

const galleryFilms = [
  { id: "v13", title: "Oil Check", file: "Oil_Check_[Text].mp4", portrait: true },
  { id: "v16", title: "Why Different Sizes", file: "Why_Different_Sizes.mp4", portrait: true },
  { id: "v12", title: "Not Just an Accident", file: "Not Just an Accident_Subs.mp4", portrait: true },
  { id: "v08", title: "6891 Explainer", file: "6891_Explainer_[VERT].mp4", portrait: true },
  { id: "v05", title: "53040 How To", file: "53040_How_To.mp4", portrait: false },
  { id: "v01", title: "2200 / 2202 Planned Shoot", file: "2200_2202_Planned_Shoot_[Captions].mp4", portrait: true },
  { id: "v10", title: "Different Manifolds", file: "Different_Manifolds_[CLEAN].mp4", portrait: true },
  { id: "v06", title: "60300 / 62300 How To", file: "60300_62300_How_To_Final.mp4", portrait: false },
  { id: "v07", title: "6852 Fall Promo", file: "6852_Fall_Promo_Caps.mp4", portrait: true },
  { id: "v11", title: "Dynamic Ramp", file: "Dynamic_Ramp_2200_2202.mp4", portrait: true },
  { id: "v04", title: "5110 Product Promo", file: "5110_Product_Promo.mp4", portrait: true },
];

const productionCredit = `
  <span class="credit-name">Elias Moreno</span>
  <span>Director · Cinematographer</span>
  <span>Editor · Colorist</span>`;

const inquiry = document.querySelector(".inquiry");
const feedback = inquiry.querySelector("[role=status]");
const sendButton = inquiry.querySelector('button[type="submit"]');
const requiredText = Array.from(inquiry.querySelectorAll('input[type="text"], textarea'));
let sendingInquiry = false;
function validateInquiry() {
  for (const field of requiredText) {
    field.setCustomValidity(field.value.trim() ? "" : "Please complete this field.");
  }
}
inquiry.addEventListener("input", () => {
  validateInquiry();
  if (!sendingInquiry) feedback.textContent = "";
});
inquiry.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (sendingInquiry) return;
  validateInquiry();
  if (!inquiry.reportValidity()) return;
  sendingInquiry = true;
  sendButton.disabled = true;
  feedback.textContent = "Sending your message…";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(inquiry.action, {
      method: "POST",
      body: new FormData(inquiry),
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    const result = await response.json().catch(() => null);
    if (response.ok && result?.ok === true) {
      inquiry.reset();
      for (const field of requiredText) field.setCustomValidity("");
      feedback.textContent = "Message sent. Thank you for reaching out.";
    } else {
      feedback.textContent = response.ok
        ? "Delivery could not be confirmed. Please use the call link if needed."
        : "Message wasn't sent. Please check your details and try again.";
    }
  } catch {
    feedback.textContent = "Delivery could not be confirmed. Please use the call link if needed.";
  } finally {
    clearTimeout(timeout);
    sendingInquiry = false;
    sendButton.disabled = false;
  }
});

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
// Keep the native scroll distance independent of the theater width.
const snapDistance = 112;
const carousel = document.querySelector(".feature-layout");
const stage = document.querySelector(".feature-stage");
const preview = document.querySelector(".feature-preview");
const track = document.querySelector(".preview-track");
const previousFilm = document.querySelector(".film-previous");
const nextFilm = document.querySelector(".film-next");
const previewToggle = document.querySelector(".preview-toggle");
const previewStatus = document.querySelector(".preview-status");
const rail = document.querySelector(".feature-rail");
const details = document.querySelector(".feature-details");
let activeFilm = featuredFilms[0];
let previewPausedByUser = false;
let stageVisible = false;

const mediaPath = (kind, film) => `${MEDIA_ROOT}/${kind}/${film.file}`;
const playbackPath = (kind, film) => `${MEDIA_ROOT}/${kind}/${film.file.replace(/\.mp4$/i, ".m4v")}`;

function buildFeatured() {
  for (const film of featuredFilms) {
    const stop = document.createElement("div");
    stop.className = "film-stop";
    stop.style.left = `${featuredFilms.indexOf(film) * snapDistance}px`;
    carousel.append(stop);
    const poster = document.createElement("div");
    poster.className = "poster-layer";
    poster.style.backgroundImage = `url("${mediaPath("posters", film)}.jpg")`;
    track.append(poster);
  }
  previousFilm.addEventListener("click", () => stepFilm(-1));
  nextFilm.addEventListener("click", () => stepFilm(1));
  const supportsScrollEnd = "onscrollend" in carousel;
  // Native scrolling selects a film. The theater animates independently of wheel deltas.
  carousel.addEventListener(supportsScrollEnd ? "scrollend" : "scroll", () => {
    const position = carousel.scrollLeft / snapDistance;
    if (supportsScrollEnd || Number.isInteger(position)) {
      setActiveFilm(featuredFilms[Math.round(position)]);
    }
  });
  bindFilmGestures(stage);
  bindFilmGestures(rail);

  rail.innerHTML = featuredFilms.map((film, index) => `
    <button class="rail-item" type="button" data-film="${film.id}" aria-current="${index === 0}">
      ${film.title}
    </button>`).join("");

  details.innerHTML = `
    <p class="format"></p>
    <p class="film-note"></p>
    <div class="film-credit">${productionCredit}</div>`;

  rail.addEventListener("click", (event) => {
    const button = event.target.closest(".rail-item");
    if (!button) return;
    const film = featuredFilms.find((item) => item.id === button.dataset.film);
    setActiveFilm(film);
  });
  setActiveFilm(featuredFilms[0], true);
}

function setActiveFilm(film, immediate = false) {
  if (!film || (activeFilm.id === film.id && !immediate)) return;
  const index = featuredFilms.indexOf(film);
  // Limit native snap targets to the neighboring films, even for a large wheel delta.
  carousel.querySelectorAll(".film-stop").forEach((stop, position) => {
    stop.style.scrollSnapAlign = Math.abs(position - index) <= 1 ? "start" : "none";
  });
  const left = index * snapDistance;
  track.style.transform = `translateX(-${index * 100}%)`;
  if (carousel.scrollLeft !== left) {
    carousel.scrollTo({ left, behavior: immediate || reducedMotion.matches ? "instant" : "smooth" });
  }
  activeFilm = film;
  previousFilm.disabled = index === 0;
  nextFilm.disabled = index === featuredFilms.length - 1;
  document.querySelector(".stage-title").textContent = film.title;
  document.querySelector(".play-film").setAttribute("aria-label", `Play ${film.title}`);
  rail.querySelectorAll(".rail-item").forEach((item) => item.setAttribute("aria-current", String(item.dataset.film === film.id)));
  details.querySelector(".format").textContent = film.format;
  details.querySelector(".film-note").textContent = film.note;
  if (rail.scrollWidth > rail.clientWidth) {
    const selected = rail.querySelector('[aria-current="true"]');
    rail.scrollTo({
      left: selected.offsetLeft - (rail.clientWidth - selected.offsetWidth) / 2,
      behavior: immediate || reducedMotion.matches ? "instant" : "smooth",
    });
  }
  if (!immediate && stage.getBoundingClientRect().top < document.querySelector(".site-header").offsetHeight) {
    carousel.scrollIntoView({ block: "start", behavior: reducedMotion.matches ? "instant" : "smooth" });
  }
  loadPreview();
}

function stepFilm(direction) {
  const index = featuredFilms.indexOf(activeFilm);
  setActiveFilm(featuredFilms[index + direction]);
}

function bindFilmGestures(surface) {
  let drag;

  surface.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest(".stage-meta, .preview-toggle")) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, moving: false };
  });
  surface.addEventListener("pointermove", event => {
    if (!drag || event.pointerId !== drag.id) return;
    const distance = event.clientX - drag.x;
    if (!drag.moving) {
      if (Math.abs(distance) < 8 || Math.abs(distance) <= Math.abs(event.clientY - drag.y)) return;
      drag.moving = true;
      surface.setPointerCapture(event.pointerId);
      track.classList.add("is-dragging");
    }
    if (reducedMotion.matches) return;
    const index = featuredFilms.indexOf(activeFilm);
    const offset = Math.max(-100, Math.min(100, distance / stage.clientWidth * 100));
    const position = Math.max(0, Math.min(featuredFilms.length - 1, index - offset / 100));
    track.style.transform = `translateX(-${position * 100}%)`;
  });
  function finishDrag(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const distance = drag.x - event.clientX;
    const moving = drag.moving;
    drag = null;
    if (!moving) return;
    track.classList.remove("is-dragging");
    track.style.transform = `translateX(-${featuredFilms.indexOf(activeFilm) * 100}%)`;
    if (event.type === "pointerup" && Math.abs(distance) >= 40) stepFilm(Math.sign(distance));
  }
  surface.addEventListener("pointerup", finishDrag);
  surface.addEventListener("pointercancel", finishDrag);
  surface.addEventListener("lostpointercapture", finishDrag);
}

let previewFrame;

function loadPreview() {
  preview.pause();
  preview.classList.remove("is-playing");
  if (previewFrame !== undefined) {
    preview.cancelVideoFrameCallback(previewFrame);
    previewFrame = undefined;
  }
  if (dialog.open || reducedMotion.matches || previewPausedByUser || !stageVisible) {
    preview.removeAttribute("src");
    preview.load();
    return;
  }

  preview.defaultMuted = true;
  preview.muted = true;
  preview.src = playbackPath("previews", activeFilm);
  const source = preview.src;
  preview.play().then(() => {
    if (preview.src !== source || preview.paused) return;
    const reveal = () => {
      previewFrame = undefined;
      if (preview.src !== source || preview.paused) return;
      preview.classList.add("is-playing");
      previewStatus.textContent = "";
    };
    if (preview.requestVideoFrameCallback) {
      previewFrame = preview.requestVideoFrameCallback(reveal);
    } else {
      reveal();
    }
  }).catch(() => {
    if (preview.src !== source) return;
    previewStatus.textContent = "Poster shown. Select Play film to watch.";
  });
}

function buildGallery() {
  const grid = document.querySelector(".gallery-grid");
  const rows = [
    galleryFilms.slice(0, 4),
    galleryFilms.slice(4, 6),
    galleryFilms.slice(6, 8),
    galleryFilms.slice(8),
  ];
  grid.innerHTML = rows.map(row => `
    <div class="gallery-row">
      ${row.map(film => `
        <div class="gallery-card ${film.portrait ? "portrait-film" : "wide-film"}" data-film="${film.id}">
          <img src="${MEDIA_ROOT}/posters/${film.id}-hero.jpg?v=2" alt="" loading="lazy" decoding="async"
            width="${film.portrait ? 540 : 960}" height="${film.portrait ? 960 : 540}" />
          <video playsinline preload="none" aria-label="${film.title}"></video>
          <button class="tile-toggle" type="button" aria-label="Play ${film.title}"></button>
          <button class="tile-fullscreen" type="button" aria-label="Fullscreen ${film.title}"></button>
        </div>`).join("")}
    </div>`).join("");

  const tiles = grid.querySelectorAll(".gallery-card");
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting && !document.fullscreenElement) {
        const video = entry.target.querySelector("video");
        if (!video.webkitDisplayingFullscreen) video.pause();
      }
    }
  });

  tiles.forEach((tile, index) => {
    const film = galleryFilms[index];
    const video = tile.querySelector("video");
    const toggle = tile.querySelector(".tile-toggle");
    const fullscreen = tile.querySelector(".tile-fullscreen");
    const start = () => {
      for (const other of grid.querySelectorAll("video")) {
        if (other !== video) other.pause();
      }
      if (!video.src) video.src = playbackPath("full", film);
      video.play().catch(() => tile.classList.remove("is-playing"));
    };
    toggle.addEventListener("click", () => video.paused ? start() : video.pause());
    video.addEventListener("playing", () => {
      tile.classList.add("is-playing");
      toggle.setAttribute("aria-label", `Pause ${film.title}`);
    });
    video.addEventListener("pause", () => {
      toggle.setAttribute("aria-label", `Play ${film.title}`);
    });
    video.addEventListener("ended", () => tile.classList.remove("is-playing"));
    fullscreen.addEventListener("click", () => {
      if (document.fullscreenElement === tile) {
        document.exitFullscreen();
        return;
      }
      if (video.paused) start();
      if (tile.requestFullscreen) {
        tile.requestFullscreen().catch(() => { video.controls = false; });
      } else if (video.webkitEnterFullscreen) {
        video.webkitEnterFullscreen();
      }
    });
    tile.addEventListener("fullscreenchange", () => {
      video.controls = document.fullscreenElement === tile;
      fullscreen.setAttribute("aria-label", video.controls ? "Exit fullscreen" : `Fullscreen ${film.title}`);
      if (!video.controls) fullscreen.focus({ preventScroll: true });
    });
    visibility.observe(tile);
  });
}

const stageObserver = new IntersectionObserver(([entry]) => {
  stageVisible = entry.isIntersecting;
  if (stageVisible) loadPreview();
  else { preview.pause(); preview.classList.remove("is-playing"); }
}, { threshold: .2 });

previewToggle.addEventListener("click", () => {
  previewPausedByUser = !previewPausedByUser;
  previewToggle.setAttribute("aria-pressed", String(previewPausedByUser));
  previewToggle.textContent = previewPausedByUser ? "Resume preview" : "Pause preview";
  if (previewPausedByUser) { preview.pause(); preview.classList.remove("is-playing"); }
  else loadPreview();
});

reducedMotion.addEventListener("change", loadPreview);
document.querySelector(".play-film").addEventListener("click", () => openPlayer(activeFilm));

const dialog = document.querySelector(".player-dialog");
const player = document.querySelector(".full-player");
const controlPlay = document.querySelector(".control-play");
const controlSeek = document.querySelector(".control-seek");
const controlTime = document.querySelector(".control-time");
const controlMute = document.querySelector(".control-mute");
const controlVolume = document.querySelector(".control-volume");

function openPlayer(film) {
  preview.pause();
  document.querySelectorAll(".gallery-card video").forEach(video => video.pause());
  document.querySelector("#player-title").textContent = film.title;
  document.querySelector(".player-credit").innerHTML = productionCredit;
  player.poster = mediaPath("posters", film) + ".jpg";
  player.src = playbackPath("full", film);
  player.load();
  dialog.showModal();
  player.play().catch(() => {});
}

function closePlayer() {
  player.pause();
  player.removeAttribute("src");
  player.load();
  dialog.close();
  if (stageVisible) loadPreview();
}

document.querySelector(".player-close").addEventListener("click", closePlayer);
dialog.addEventListener("click", (event) => { if (event.target === dialog) closePlayer(); });
dialog.addEventListener("cancel", (event) => { event.preventDefault(); closePlayer(); });

const formatTime = (seconds) => {
  if (!Number.isFinite(seconds)) return "00:00";
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60);
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
};

player.addEventListener("play", () => { controlPlay.textContent = "Pause"; controlPlay.setAttribute("aria-label", "Pause"); });
player.addEventListener("pause", () => { controlPlay.textContent = "Play"; controlPlay.setAttribute("aria-label", "Play"); });
function updateTime() {
  controlSeek.value = player.duration ? String((player.currentTime / player.duration) * 1000) : "0";
  controlTime.textContent = `${formatTime(player.currentTime)} / ${formatTime(Math.round(player.duration))}`;
}
player.addEventListener("loadedmetadata", updateTime);
player.addEventListener("timeupdate", updateTime);
controlPlay.addEventListener("click", () => player.paused ? player.play() : player.pause());
controlSeek.addEventListener("input", () => { if (player.duration) player.currentTime = (Number(controlSeek.value) / 1000) * player.duration; });
controlMute.addEventListener("click", () => {
  player.muted = !player.muted;
  controlMute.textContent = player.muted ? "Unmute" : "Mute";
  controlMute.setAttribute("aria-label", player.muted ? "Unmute" : "Mute");
});
controlVolume.addEventListener("input", () => { player.volume = Number(controlVolume.value); player.muted = false; controlMute.textContent = "Mute"; });
document.querySelector(".control-fullscreen").addEventListener("click", () => {
  if (player.requestFullscreen) player.requestFullscreen();
  else if (player.webkitEnterFullscreen) player.webkitEnterFullscreen();
});

buildFeatured();
buildGallery();
stageObserver.observe(stage);
document.querySelector(".current-year").textContent = new Date().getFullYear();

