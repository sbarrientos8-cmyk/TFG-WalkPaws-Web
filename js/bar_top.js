const TOPBAR_CACHE_KEY = "walkpaws_topbar_cache";
const DEFAULT_TOPBAR_PHOTO = "assets/images/default-shelter.png";
const TOPBAR_EMPTY_PHOTO = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==";

function ensureTopBarPhotoStyles() {
    if (document.getElementById("topbarPhotoStyles")) return;

    const style = document.createElement("style");
    style.id = "topbarPhotoStyles";
    style.textContent = `
        .topbar-photo-shell {
            position: relative;
            width: 52px;
            height: 52px;
            border-radius: 50%;
            overflow: hidden;
            flex-shrink: 0;
            border: 2px solid #f1f1f1;
            background: #e3e7e5;
        }

        .topbar-photo-shell img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            display: block;
            transition: opacity 0.2s ease;
        }

        .topbar-photo-placeholder {
            position: absolute;
            inset: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            text-align: center;
            padding: 6px;
            font-size: 9px;
            font-weight: 700;
            letter-spacing: 0.02em;
            color: #6f7673;
            background: #e3e7e5;
            text-transform: uppercase;
            animation: topbarLoadingPulse 1.2s ease-in-out infinite;
        }

        .topbar-photo-shell.is-loaded .topbar-photo-placeholder {
            display: none;
        }

        .topbar-photo-shell.is-empty .topbar-photo-placeholder {
            animation: none;
        }

        .topbar-photo-shell.is-loading img,
        .topbar-photo-shell.is-empty img {
            opacity: 0;
        }

        .topbar-photo-shell.is-loaded img {
            opacity: 1;
        }

        @keyframes topbarLoadingPulse {
            0%,
            100% {
                opacity: 0.55;
            }

            50% {
                opacity: 1;
            }
        }
    `;

    document.head.appendChild(style);
}

function ensureTopBarPhotoUI(photoEl) {
    if (!photoEl) return null;

    ensureTopBarPhotoStyles();

    let shell = photoEl.parentElement;
    if (!shell || !shell.classList.contains("topbar-photo-shell")) {
        shell = document.createElement("div");
        shell.className = "topbar-photo-shell is-loading";
        photoEl.parentNode.insertBefore(shell, photoEl);
        shell.appendChild(photoEl);
    }

    let placeholder = shell.querySelector(".topbar-photo-placeholder");
    if (!placeholder) {
        placeholder = document.createElement("div");
        placeholder.className = "topbar-photo-placeholder";
        placeholder.textContent = "Cargando";
        shell.appendChild(placeholder);
    }

    return { shell, placeholder };
}

function setTopBarPhotoState(photoEl, state = "loading", label = "Cargando") {
    const ui = ensureTopBarPhotoUI(photoEl);
    if (!ui) return;

    const { shell, placeholder } = ui;
    shell.classList.remove("is-loading", "is-loaded", "is-empty");
    shell.classList.add(`is-${state}`);
    placeholder.textContent = label;
}

function getCachedTopBar() {
    try {
        const raw = sessionStorage.getItem(TOPBAR_CACHE_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch (error) {
        console.warn("No se pudo leer la cache del top bar:", error);
        return null;
    }
}

function setCachedTopBar(data = {}) {
    try {
        sessionStorage.setItem(TOPBAR_CACHE_KEY, JSON.stringify({
            name: data.name || "Refugio",
            email: data.email || "",
            photo: data.photo && data.photo !== DEFAULT_TOPBAR_PHOTO ? data.photo : ""
        }));
    } catch (error) {
        console.warn("No se pudo guardar la cache del top bar:", error);
    }
}

function hydrateTopBarFromCache(title = "Dashboard") {
    const cached = getCachedTopBar();

    if (cached) {
        loadTopBar({
            title,
            name: cached.name,
            email: cached.email,
            photo: cached.photo
        });
        return true;
    }

    loadTopBar({ title });
    return false;
}

function loadTopBar(options = {}) {
    const title = options.title ?? "Dashboard";
    const name = options.name ?? "Cargando refugio...";
    const email = options.email ?? "Cargando email...";
    const photo = options.photo ?? DEFAULT_TOPBAR_PHOTO;

    const titleEl = document.getElementById("topbarTitle");
    const nameEl = document.getElementById("topbarShelterName");
    const emailEl = document.getElementById("topbarShelterEmail");
    const photoEl = document.getElementById("topbarShelterPhoto");

    if (titleEl) titleEl.textContent = title;
    if (nameEl) nameEl.textContent = name;
    if (emailEl) emailEl.textContent = email;

    if (photoEl) {
        const nextPhoto = photo && photo !== DEFAULT_TOPBAR_PHOTO ? photo : "";

        if (!nextPhoto) {
            photoEl.src = TOPBAR_EMPTY_PHOTO;
            setTopBarPhotoState(photoEl, "empty", "Sin foto");
            return;
        }

        setTopBarPhotoState(photoEl, "loading", "Cargando");

        photoEl.onload = function () {
            setTopBarPhotoState(this, "loaded");
        };

        photoEl.onerror = function () {
            this.src = TOPBAR_EMPTY_PHOTO;
            setTopBarPhotoState(this, "empty", "Sin foto");
        };

        if (photoEl.src !== nextPhoto) {
            photoEl.src = nextPhoto;
        } else if (photoEl.complete && photoEl.naturalWidth > 0) {
            setTopBarPhotoState(photoEl, "loaded");
        }
    }
}
