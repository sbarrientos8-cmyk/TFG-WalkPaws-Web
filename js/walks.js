const SUPABASE_URL = "https://nbcxqbooivodgzjtmqgf.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_3UHnHjCDgviDJP2GfsrRHg_SxIlrW_A";

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Top stats
const totalWalksEl = document.getElementById("totalWalks");
const totalKmEl = document.getElementById("totalKm");
const totalPointsEl = document.getElementById("totalPoints");
const totalWalkersEl = document.getElementById("totalWalkers");

// Tables
const walksTableBody = document.getElementById("walksTableBody");
const walkersTableBody = document.getElementById("walkersTableBody");
const emptyWalksMessage = document.getElementById("emptyWalksMessage");
const emptyWalkersMessage = document.getElementById("emptyWalkersMessage");
const walksPageLoader = document.getElementById("walksPageLoader");
const walksPageContent = document.getElementById("walksPageContent");
const walkDayFilter = document.getElementById("walkDayFilter");
const walkWeekFilter = document.getElementById("walkWeekFilter");

// Modal mapa
const walkMapModal = document.getElementById("walkMapModal");
const closeWalkMapModal = document.getElementById("closeWalkMapModal");
const walkMapTitle = document.getElementById("walkMapTitle");
const walkMapInfo = document.getElementById("walkMapInfo");
const DEFAULT_DOG_PHOTO = "assets/images/default-dog.png";
const DEFAULT_USER_PHOTO = "images/default-user.svg";

let currentShelter = null;
let currentUser = null;
let walkMap = null;
let walkPolyline = null;
let walkMarkers = [];
let allShelterWalks = [];
let currentDogsMap = {};
let currentProfilesMap = {};

/* -------------------- Helpers -------------------- */

function formatDate(dateString) {
    if (!dateString) return "-";

    const date = new Date(dateString);
    return date.toLocaleDateString("es-ES", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    });
}

function formatDateTime(dateString) {
    if (!dateString) return "-";

    const date = new Date(dateString);
    return date.toLocaleString("es-ES", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

function formatDuration(seconds) {
    const totalSeconds = Number(seconds || 0);

    if (totalSeconds <= 0) return "0 min";

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);

    if (hours > 0 && minutes > 0) {
        return `${hours} h ${minutes} min`;
    }

    if (hours > 0) {
        return `${hours} h`;
    }

    return `${minutes} min`;
}

function formatKm(value) {
    return `${Number(value || 0).toFixed(2)} km`;
}

function startOfDay(date) {
    const result = new Date(date);
    result.setHours(0, 0, 0, 0);
    return result;
}

function endOfDay(date) {
    const result = new Date(date);
    result.setHours(23, 59, 59, 999);
    return result;
}

function getWeekRange(weekValue) {
    const [yearPart, weekPart] = (weekValue || "").split("-W");
    const year = Number(yearPart);
    const week = Number(weekPart);

    if (!year || !week) return null;

    const simple = new Date(Date.UTC(year, 0, 1 + (week - 1) * 7));
    const day = simple.getUTCDay() || 7;

    if (day <= 4) {
        simple.setUTCDate(simple.getUTCDate() - day + 1);
    } else {
        simple.setUTCDate(simple.getUTCDate() + 8 - day);
    }

    const start = new Date(simple);
    start.setUTCHours(0, 0, 0, 0);

    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 6);
    end.setUTCHours(23, 59, 59, 999);

    return { start, end };
}

function getCurrentWeekValue() {
    const now = new Date();
    const current = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
    const dayNumber = current.getUTCDay() || 7;

    current.setUTCDate(current.getUTCDate() + 4 - dayNumber);

    const yearStart = new Date(Date.UTC(current.getUTCFullYear(), 0, 1));
    const weekNumber = Math.ceil((((current - yearStart) / 86400000) + 1) / 7);

    return `${current.getUTCFullYear()}-W${String(weekNumber).padStart(2, "0")}`;
}

function getCurrentWeekWalks() {
    const currentWeekRange = getWeekRange(getCurrentWeekValue());
    if (!currentWeekRange) return allShelterWalks;

    return allShelterWalks.filter(walk => {
        const walkDate = new Date(walk.started_at || walk.created_at);
        return walkDate >= currentWeekRange.start && walkDate <= currentWeekRange.end;
    });
}

function safeImage(url, fallback = DEFAULT_DOG_PHOTO) {
    if (url && typeof url === "string" && url.trim()) {
        return url;
    }

    if (typeof fallback === "string" && fallback.includes("via.placeholder.com")) {
        if (fallback.includes("ðŸ‘¤") || fallback.includes("👤")) {
            return DEFAULT_USER_PHOTO;
        }

        return DEFAULT_DOG_PHOTO;
    }

    return fallback;
}

function clearElement(el) {
    if (el) el.innerHTML = "";
}

function showElement(el) {
    if (!el) return;

    if (el === walkMapModal) {
        el.style.display = "flex";
        return;
    }

    el.style.display = "block";
}

function hideElement(el) {
    if (el) el.style.display = "none";
}

function showWalksPageContent() {
    if (walksPageContent) {
        walksPageContent.classList.add("is-ready");
    }

    if (walksPageLoader) {
        walksPageLoader.classList.add("hidden");

        window.setTimeout(() => {
            walksPageLoader.style.display = "none";
        }, 200);
    }
}

function getFilteredWalks() {
    if (walkDayFilter?.value) {
        const start = startOfDay(new Date(walkDayFilter.value));
        const end = endOfDay(new Date(walkDayFilter.value));

        return allShelterWalks.filter(walk => {
            const walkDate = new Date(walk.started_at || walk.created_at);
            return walkDate >= start && walkDate <= end;
        });
    }

    if (walkWeekFilter?.value) {
        const range = getWeekRange(walkWeekFilter.value);
        if (!range) return allShelterWalks;

        return allShelterWalks.filter(walk => {
            const walkDate = new Date(walk.started_at || walk.created_at);
            return walkDate >= range.start && walkDate <= range.end;
        });
    }

    return allShelterWalks;
}

function renderFilteredWalksData() {
    const filteredWalks = getFilteredWalks();
    const currentWeekWalks = getCurrentWeekWalks();
    renderStats(currentWeekWalks, currentProfilesMap);
    renderWalksTable(filteredWalks, currentDogsMap, currentProfilesMap);
    renderWalkersTable(allShelterWalks, currentProfilesMap);
}

/* -------------------- Shelter actual -------------------- */

async function getCurrentShelter() {
    const { data: authData, error: authError } = await supabaseClient.auth.getUser();

    if (authError) {
        throw authError;
    }

    const user = authData.user;

    if (!user) {
        window.location.href = "index.html";
        return null;
    }

    const { data: shelter, error: shelterError } = await supabaseClient
        .from("shelters")
        .select("*")
        .eq("auth_user_id", user.id)
        .single();

    if (shelterError) {
        throw shelterError;
    }

    currentUser = user;
    currentShelter = shelter;

    return shelter;
}

/* -------------------- Carga de datos -------------------- */

async function loadWalksForShelter(shelterId) {
    const { data, error } = await supabaseClient
        .from("walks")
        .select("*")
        .eq("shelter_id", shelterId)
        .order("started_at", { ascending: false });

    if (error) {
        throw error;
    }

    return data || [];
}

async function loadDogsByIds(dogIds) {
    if (!dogIds.length) return [];

    const { data, error } = await supabaseClient
        .from("dogs")
        .select("id, name, photo_url, breed")
        .in("id", dogIds);

    if (error) {
        throw error;
    }

    return data || [];
}

async function loadProfilesByIds(profileIds) {
    if (!profileIds.length) return [];

    const { data, error } = await supabaseClient
        .from("profiles")
        .select("id, name, email, avatar_url, points")
        .in("id", profileIds);

    if (error) {
        throw error;
    }

    return data || [];
}

/* -------------------- Render stats -------------------- */

function renderStats(walks, profilesMap) {
    const totalWalks = walks.length;
    const totalKm = walks.reduce((sum, walk) => sum + Number(walk.distance_km || 0), 0);
    const totalPoints = walks.reduce((sum, walk) => sum + Number(walk.points_earned || 0), 0);

    const uniqueWalkerIds = [...new Set(walks.map(w => w.profile_id).filter(Boolean))];
    const validWalkerIds = uniqueWalkerIds.filter(id => profilesMap[id]);

    if (totalWalksEl) totalWalksEl.textContent = totalWalks;
    if (totalKmEl) totalKmEl.textContent = formatKm(totalKm);
    if (totalPointsEl) totalPointsEl.textContent = totalPoints;
    if (totalWalkersEl) totalWalkersEl.textContent = validWalkerIds.length;
}

/* -------------------- Render tabla paseos -------------------- */

function renderWalksTable(walks, dogsMap, profilesMap) {
    clearElement(walksTableBody);

    if (!walks.length) {
        showElement(emptyWalksMessage);
        return;
    }

    hideElement(emptyWalksMessage);

    walks.forEach(walk => {
        const dog = dogsMap[walk.dog_id] || {};
        const profile = profilesMap[walk.profile_id] || {};

        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>
                <div class="dog-cell">
                    <img 
                        src="${safeImage(dog.photo_url, "https://via.placeholder.com/44x44?text=🐾")}" 
                        alt="${dog.name || "Perro"}"
                        onerror="this.src='https://via.placeholder.com/44x44?text=🐾'"
                    >
                </div>
            </td>

            <td>
                <div class="primary-text">${dog.name || "-"}</div>
                <div class="secondary-text">${dog.breed || ""}</div>
            </td>

            <td>
                <div class="primary-text">${profile.name || "Usuario sin nombre"}</div>
                <div class="secondary-text">${profile.email || ""}</div>
            </td>

            <td>${formatDuration(walk.duration_seconds)}</td>

            <td>${formatKm(walk.distance_km)}</td>

            <td>
                <span class="points-badge">${Number(walk.points_earned || 0)} pts</span>
            </td>

            <td>${formatDateTime(walk.started_at)}</td>

            <td>
                <button 
                    type="button" 
                    class="map-preview-btn" 
                    data-walk-id="${walk.id}"
                    data-dog-name="${dog.name || 'Perro'}"
                    data-user-name="${profile.name || 'Usuario'}"
                >
                    <i class="fas fa-map-marked-alt"></i> Ver mapa
                </button>
            </td>
        `;

        walksTableBody.appendChild(tr);
    });

    attachMapButtons();
}

/* -------------------- Render tabla usuarios -------------------- */

function renderWalkersTable(walks, profilesMap) {
    clearElement(walkersTableBody);

    const grouped = {};

    walks.forEach(walk => {
        if (!walk.profile_id) return;

        if (!grouped[walk.profile_id]) {
            grouped[walk.profile_id] = {
                totalPoints: 0
            };
        }

        grouped[walk.profile_id].totalPoints += Number(walk.points_earned || 0);
    });

    const walkerIds = Object.keys(grouped);

    if (!walkerIds.length) {
        showElement(emptyWalkersMessage);
        return;
    }

    hideElement(emptyWalkersMessage);

    const sortedWalkerIds = walkerIds.sort((a, b) => {
        return grouped[b].totalPoints - grouped[a].totalPoints;
    });

    sortedWalkerIds.forEach(profileId => {
        const profile = profilesMap[profileId];

        if (!profile) return;

        const tr = document.createElement("tr");

        tr.innerHTML = `
            <td>
                <div class="user-cell">
                    <img 
                        src="${safeImage(profile.avatar_url, "https://via.placeholder.com/44x44?text=👤")}" 
                        alt="${profile.name || "Usuario"}"
                        onerror="this.src='https://via.placeholder.com/44x44?text=👤'"
                    >
                </div>
            </td>

            <td>
                <div class="primary-text">${profile.name || "Sin nombre"}</div>
            </td>

            <td>${profile.email || "-"}</td>

            <td>
                <span class="points-badge">${grouped[profileId].totalPoints} pts</span>
            </td>
        `;

        walkersTableBody.appendChild(tr);
    });
}

/* -------------------- Modal mapa -------------------- */

function initWalkMapIfNeeded() {
    if (walkMap) return;

    walkMap = L.map("walkMap");

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors"
    }).addTo(walkMap);
}

function clearWalkMap() {
    if (!walkMap) return;

    if (walkPolyline) {
        walkMap.removeLayer(walkPolyline);
        walkPolyline = null;
    }

    walkMarkers.forEach(marker => walkMap.removeLayer(marker));
    walkMarkers = [];
}

async function getWalkRoutePoints(walkId) {
    const { data: points, error } = await supabaseClient
        .from("walk_points")
        .select("lat, lon, seq, recorded_at")
        .eq("walk_id", walkId)
        .order("seq", { ascending: true });

    if (error) {
        throw error;
    }

    return points || [];
}

async function getWalkById(walkId) {
    const { data, error } = await supabaseClient
        .from("walks")
        .select("*")
        .eq("id", walkId)
        .single();

    if (error) {
        throw error;
    }

    return data;
}

function normalizeRouteSimplified(routeSimplified) {
    if (!routeSimplified) return [];

    if (Array.isArray(routeSimplified)) {
        return routeSimplified
            .map(point => {
                if (Array.isArray(point) && point.length >= 2) {
                    return [Number(point[0]), Number(point[1])];
                }

                if (point && typeof point === "object") {
                    const lat = point.lat ?? point.latitude;
                    const lon = point.lon ?? point.lng ?? point.longitude;
                    if (lat != null && lon != null) {
                        return [Number(lat), Number(lon)];
                    }
                }

                return null;
            })
            .filter(Boolean);
    }

    return [];
}

async function openWalkMap(walkId, dogName, userName) {
    try {
        initWalkMapIfNeeded();
        clearWalkMap();

        const walk = await getWalkById(walkId);
        let points = await getWalkRoutePoints(walkId);

        let coords = [];

        if (points.length > 0) {
            coords = points.map(p => [Number(p.lat), Number(p.lon)]);
        } else {
            coords = normalizeRouteSimplified(walk.route_simplified);
        }

        if (!coords.length) {
            walkMapTitle.textContent = `Ruta de ${dogName}`;
            walkMapInfo.textContent = "Este paseo no tiene puntos GPS registrados.";
            showElement(walkMapModal);

            setTimeout(() => {
                walkMap.invalidateSize();
                walkMap.setView([40.4168, -3.7038], 6);
            }, 100);

            return;
        }

        walkMapTitle.textContent = `Ruta de ${dogName}`;
        walkMapInfo.textContent = `${userName} realizó este paseo el ${formatDateTime(walk.started_at)}. Distancia: ${formatKm(walk.distance_km)} · Duración: ${formatDuration(walk.duration_seconds)} · Puntos: ${walk.points_earned || 0}`;

        walkPolyline = L.polyline(coords, {
            color: "red",
            weight: 5,
            opacity: 0.85
        }).addTo(walkMap);

        const startMarker = L.marker(coords[0]).addTo(walkMap);
        const endMarker = L.marker(coords[coords.length - 1]).addTo(walkMap);

        startMarker.bindPopup("Inicio del paseo");
        endMarker.bindPopup("Fin del paseo");

        walkMarkers.push(startMarker, endMarker);

        showElement(walkMapModal);

        setTimeout(() => {
            walkMap.invalidateSize();
            walkMap.fitBounds(walkPolyline.getBounds(), { padding: [40, 40] });
        }, 100);

    } catch (error) {
        console.error("Error cargando el mapa del paseo:", error);
        alert("No se pudo cargar el mapa del paseo.");
    }
}

function closeMapModal() {
    hideElement(walkMapModal);
}

function attachMapButtons() {
    document.querySelectorAll(".map-preview-btn").forEach(button => {
        button.addEventListener("click", function () {
            const walkId = this.dataset.walkId;
            const dogName = this.dataset.dogName || "Perro";
            const userName = this.dataset.userName || "Usuario";

            openWalkMap(walkId, dogName, userName);
        });
    });
}

/* -------------------- Carga principal -------------------- */

async function loadWalksPage() {
    try {
        await loadShelterTopBar("Paseos");

        const shelter = await getCurrentShelter();
        if (!shelter) return;

        const walks = await loadWalksForShelter(shelter.id);

        const dogIds = [...new Set(walks.map(w => w.dog_id).filter(Boolean))];
        const profileIds = [...new Set(walks.map(w => w.profile_id).filter(Boolean))];

        const [dogs, profiles] = await Promise.all([
            loadDogsByIds(dogIds),
            loadProfilesByIds(profileIds)
        ]);

        const dogsMap = {};
        dogs.forEach(dog => {
            dogsMap[dog.id] = dog;
        });

        const profilesMap = {};
        profiles.forEach(profile => {
            profilesMap[profile.id] = profile;
        });

        allShelterWalks = walks;
        currentDogsMap = dogsMap;
        currentProfilesMap = profilesMap;

        renderFilteredWalksData();

    } catch (error) {
        console.error("Error cargando la página de paseos:", error);

        showElement(emptyWalksMessage);
        emptyWalksMessage.textContent = "No se pudieron cargar los paseos del refugio.";

        showElement(emptyWalkersMessage);
        emptyWalkersMessage.textContent = "No se pudieron cargar los usuarios del refugio.";
    } finally {
        showWalksPageContent();
    }
}

/* -------------------- Eventos -------------------- */

if (closeWalkMapModal) {
    closeWalkMapModal.addEventListener("click", closeMapModal);
}

if (walkMapModal) {
    walkMapModal.addEventListener("click", function (event) {
        if (event.target === walkMapModal) {
            closeMapModal();
        }
    });
}

if (walkDayFilter) {
    walkDayFilter.addEventListener("change", function () {
        if (this.value && walkWeekFilter) {
            walkWeekFilter.value = "";
        }
        renderFilteredWalksData();
    });
}

if (walkWeekFilter) {
    walkWeekFilter.addEventListener("change", function () {
        if (this.value && walkDayFilter) {
            walkDayFilter.value = "";
        }
        renderFilteredWalksData();
    });
}

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && walkMapModal && walkMapModal.style.display === "flex") {
        closeMapModal();
    }
});

document.addEventListener("DOMContentLoaded", loadWalksPage);
