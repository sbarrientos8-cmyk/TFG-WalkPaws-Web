const SUPABASE_URL = "https://nbcxqbooivodgzjtmqgf.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_3UHnHjCDgviDJP2GfsrRHg_SxIlrW_A";

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const dogsCount = document.getElementById("dogsCount");
const walkableCount = document.getElementById("walkableCount");
const disabledCount = document.getElementById("disabledCount");
const raisedMoney = document.getElementById("raisedMoney");

const breedChart = document.getElementById("breedChart");
const breedChartTotal = document.getElementById("breedChartTotal");
const breedLegend = document.getElementById("breedLegend");

const donationsList = document.getElementById("donationsList");
const walksList = document.getElementById("walksList");
const dashboardPageLoader = document.getElementById("dashboardPageLoader");
const dashboardPageContent = document.getElementById("dashboardPageContent");

const topbarTitle = document.getElementById("topbarTitle");
const topbarShelterName = document.getElementById("topbarShelterName");
const topbarShelterEmail = document.getElementById("topbarShelterEmail");
const topbarShelterPhoto = document.getElementById("topbarShelterPhoto");

const DEFAULT_DOG_PHOTO = "assets/images/default-dog.png";
const DEFAULT_SHELTER_PHOTO = "assets/images/default-shelter.png";
const DEFAULT_PROFILE_PHOTO = "images/default-user.svg";

const favoriteDogContent = document.getElementById("favoriteDogContent");
const topWalkerContent = document.getElementById("topWalkerContent");


const CHART_COLORS = [
    "#8C8CF5",
    "#F2D06B",
    "#C8D2C0",
    "#79BFA1",
    "#F29E85",
    "#A7B8FF",
    "#93D36B",
    "#E7A6D8",
    "#A7D8F0",
    "#D8C18F"
];

function showDashboardPageContent() {
    if (dashboardPageContent) {
        dashboardPageContent.classList.add("is-ready");
    }

    if (dashboardPageLoader) {
        dashboardPageLoader.classList.add("hidden");

        window.setTimeout(() => {
            dashboardPageLoader.style.display = "none";
        }, 200);
    }
}

function formatMoney(value) {
    return `${Number(value || 0).toFixed(2)}€`;
}

function formatDate(dateString) {
    if (!dateString) return "Sin fecha";
    const date = new Date(dateString);
    return date.toLocaleDateString("es-ES", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    });
}

function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text ?? "";
    return div.innerHTML;
}

function getStartOfCurrentWeek() {
    const now = new Date();
    const start = new Date(now);
    const day = start.getDay();
    const diffToMonday = day === 0 ? -6 : 1 - day;

    start.setDate(start.getDate() + diffToMonday);
    start.setHours(0, 0, 0, 0);

    return start;
}

function safePhoto(url, fallback = DEFAULT_DOG_PHOTO) {
    if (!url || typeof url !== "string" || !url.trim()) {
        return fallback;
    }
    return url;
}

async function getCurrentShelter() {
    const { data: authData, error: authError } = await supabaseClient.auth.getUser();

    if (authError) throw authError;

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

    if (shelterError) throw shelterError;

    return { user, shelter };
}

async function loadShelterTopBar(title = "Dashboard") {
    hydrateTopBarFromCache(title);

    const context = await getCurrentShelter();
    if (!context) return null;

    const { user, shelter } = context;

    const topBarData = {
        title,
        name: shelter.name || "Refugio",
        email: shelter.contact_email || user.email || "",
        photo: safePhoto(shelter.photo_url, DEFAULT_SHELTER_PHOTO)
    };

    setCachedTopBar(topBarData);
    loadTopBar(topBarData);

    return { user, shelter };
}

function renderStats(dogs, weeklyRaised = 0) {
    if (dogsCount) dogsCount.textContent = dogs.length;
    if (walkableCount) dogs.filter(d => d.is_walkable).length;
    if (walkableCount) walkableCount.textContent = dogs.filter(d => d.is_walkable).length;
    if (disabledCount) disabledCount.textContent = dogs.filter(d => d.is_disabled).length;

    if (raisedMoney) {
        raisedMoney.textContent = formatMoney(weeklyRaised);
    }
}

function groupBreeds(dogs) {
    const breedMap = new Map();

    dogs.forEach(dog => {
        const breed = dog.breed && dog.breed.trim() ? dog.breed.trim() : "Sin raza indicada";
        breedMap.set(breed, (breedMap.get(breed) || 0) + 1);
    });

    return [...breedMap.entries()]
        .map(([breed, count], index) => ({
            breed,
            count,
            color: CHART_COLORS[index % CHART_COLORS.length]
        }))
        .sort((a, b) => b.count - a.count);
}

function renderBreedSection(dogs) {
    if (!breedChart || !breedLegend || !breedChartTotal) return;

    breedLegend.innerHTML = "";
    breedChartTotal.textContent = dogs.length;

    if (!dogs.length) {
        breedChart.style.background = "conic-gradient(#e6e6df 0deg 360deg)";
        breedLegend.innerHTML = `<div class="empty-state">Todavía no hay perros registrados para mostrar las razas.</div>`;
        return;
    }

    const breeds = groupBreeds(dogs);
    const total = dogs.length;
    const topBreeds = breeds.slice(0, 5);
    const otherBreeds = breeds.slice(5);
    const summarizedBreeds = [...topBreeds];

    if (otherBreeds.length) {
        const otherCount = otherBreeds.reduce((sum, item) => sum + item.count, 0);
        summarizedBreeds.push({
            breed: "Otros",
            count: otherCount,
            color: CHART_COLORS[5 % CHART_COLORS.length]
        });
    }

    let currentAngle = 0;
    const gradientParts = [];

    summarizedBreeds.forEach(item => {
        const angle = (item.count / total) * 360;
        gradientParts.push(`${item.color} ${currentAngle}deg ${currentAngle + angle}deg`);
        currentAngle += angle;
    });

    breedChart.style.background = `conic-gradient(${gradientParts.join(", ")})`;

    function createBreedLegendItem(item) {
        const percentage = Math.round((item.count / total) * 100);

        const legendItem = document.createElement("div");
        legendItem.className = "breed-legend-item";

        legendItem.innerHTML = `
            <span class="breed-color" style="background:${item.color};"></span>
            <div class="breed-legend-text">
                <div class="breed-legend-top">
                    <span class="breed-name">${escapeHtml(item.breed)}</span>
                    <span class="breed-value">${item.count} (${percentage}%)</span>
                </div>
                <div class="legend-bar">
                    <div class="legend-bar-fill" style="width:${percentage}%; background:${item.color};"></div>
                </div>
            </div>
        `;

        return legendItem;
    }

    summarizedBreeds.forEach(item => {
        breedLegend.appendChild(createBreedLegendItem(item));
    });
}

function getClosestDonations(dogs) {
    return dogs
        .filter(dog =>
            dog.is_disabled === true &&
            dog.donation_goal_eur !== null &&
            Number(dog.donation_goal_eur) > 0
        )
        .map(dog => {
            const goal = Number(dog.donation_goal_eur || 0);
            const raised = Number(dog.donation_raised_eur || 0);
            const progress = Math.min((raised / goal) * 100, 100);

            return {
                ...dog,
                goal,
                raised,
                progress
            };
        })
        .filter(dog => dog.progress < 100)
        .sort((a, b) => b.progress - a.progress)
        .slice(0, 4);
}

function renderDonationsSection(dogs) {
    if (!donationsList) return;

    donationsList.innerHTML = "";

    const donations = getClosestDonations(dogs);

    if (!donations.length) {
        donationsList.innerHTML = `
            <div class="empty-state">
                No hay donaciones activas pendientes de completarse.
            </div>
        `;
        return;
    }

    donations.forEach(dog => {
        const item = document.createElement("article");
        item.className = "donation-item";

        item.innerHTML = `
            <img
                class="donation-photo"
                src="${safePhoto(dog.photo_url)}"
                alt="${escapeHtml(dog.name || "Perro")}"
                onerror="this.src='${DEFAULT_DOG_PHOTO}'"
            />

            <div class="donation-info">
                <div class="donation-top">
                    <span class="donation-name">${escapeHtml(dog.name || "Sin nombre")}</span>
                    <span class="donation-percent">${Math.round(dog.progress)}%</span>
                </div>

                <div class="donation-meta">
                    ${formatMoney(dog.raised)} de ${formatMoney(dog.goal)}
                </div>

                <div class="progress-bar">
                    <div class="progress-bar-fill" style="width:${dog.progress}%;"></div>
                </div>
            </div>
        `;

        donationsList.appendChild(item);
    });
}

async function loadRecentWalks() {
    const context = await getCurrentShelter();
    if (!context) return [];

    const { shelter } = context;

    const { data, error } = await supabaseClient
        .from("walks")
        .select(`
            id,
            distance_km,
            started_at,
            ended_at,
            created_at,
            status,
            dog:dogs (
                id,
                name,
                breed,
                photo_url
            )
        `)
        .eq("shelter_id", shelter.id)
        .eq("status", "finished")
        .order("started_at", { ascending: false })
        .limit(4);

    if (error) throw error;

    return data || [];
}

function renderWalksSection(walks) {
    if (!walksList) return;

    walksList.innerHTML = "";

    if (!walks || walks.length === 0) {
        walksList.innerHTML = `
            <div class="empty-state">
                Todavía no hay paseos registrados.
            </div>
        `;
        return;
    }

    walks.forEach(walk => {
        const dog = walk.dog || {};
        const item = document.createElement("article");
        item.className = "walk-item";

        item.innerHTML = `
            <div class="walk-left">
                <img
                    class="walk-photo"
                    src="${safePhoto(dog.photo_url)}"
                    alt="${escapeHtml(dog.name || "Perro")}"
                    onerror="this.src='${DEFAULT_DOG_PHOTO}'"
                />

                <div class="walk-text">
                    <div class="walk-name">${escapeHtml(dog.name || "Sin nombre")}</div>
                    <div class="walk-breed">${escapeHtml(dog.breed || "Sin raza indicada")}</div>
                </div>
            </div>

            <div class="walk-right">
                <div class="walk-km">${Number(walk.distance_km || 0).toFixed(1)} km</div>
                <div class="walk-date">${formatDate(walk.started_at || walk.created_at)}</div>
            </div>
        `;

        walksList.appendChild(item);
    });
}

async function loadFavoriteDog() {
    const context = await getCurrentShelter();
    if (!context) return null;

    const { shelter } = context;

    const { data, error } = await supabaseClient
        .from("walks")
        .select(`
            dog_id,
            dogs (
                id,
                name,
                breed,
                photo_url
            )
        `)
        .eq("shelter_id", shelter.id)
        .eq("status", "finished");

    if (error) throw error;

    if (!data || data.length === 0) {
        return null;
    }

    const counter = new Map();

    data.forEach(walk => {
        const dogId = walk.dog_id;
        const dog = Array.isArray(walk.dogs) ? walk.dogs[0] : walk.dogs;

        if (!dogId || !dog) return;

        if (!counter.has(dogId)) {
            counter.set(dogId, {
                dog,
                walksCount: 0
            });
        }

        counter.get(dogId).walksCount += 1;
    });

    const sorted = [...counter.values()].sort((a, b) => b.walksCount - a.walksCount);

    return sorted[0] || null;
}

function renderFavoriteDog(favoriteDog) {
    if (!favoriteDogContent) return;

    if (!favoriteDog) {
        favoriteDogContent.innerHTML = `
            <div class="favorite-dog-empty">
                Todavía no hay suficientes paseos para destacar un perro favorito.
            </div>
        `;
        return;
    }

    const dog = favoriteDog.dog || {};
    const walksCount = favoriteDog.walksCount || 0;
    const textWalks = walksCount === 1 ? "1 vez paseado" : `${walksCount} veces paseado`;

    favoriteDogContent.innerHTML = `
        <div class="favorite-dog-box">
            <div class="favorite-dog-inner">
                <div class="favorite-dog-image-wrap">
                    <img
                        class="favorite-dog-image"
                        src="${safePhoto(dog.photo_url, DEFAULT_DOG_PHOTO)}"
                        alt="${escapeHtml(dog.name || "Perro")}"
                        onerror="this.src='${DEFAULT_DOG_PHOTO}'"
                    />
                    <div class="favorite-dog-badge">${textWalks}</div>
                </div>

                <div class="favorite-dog-info">
                    <div class="favorite-dog-name">${escapeHtml(dog.name || "Sin nombre")}</div>
                    <div class="favorite-dog-breed">${escapeHtml(dog.breed || "Sin raza indicada")}</div>
                </div>
            </div>
        </div>
    `;
}

async function loadDogsForDashboard() {
    const context = await getCurrentShelter();
    if (!context) return [];

    const { shelter } = context;

    const { data: dogs, error } = await supabaseClient
        .from("dogs")
        .select("*")
        .eq("shelter_id", shelter.id)
        .eq("is_active", true)
        .order("created_at", { ascending: false });

    if (error) throw error;

    return dogs || [];
}

async function loadWeeklyRaisedForDogs(dogs) {
    const dogIds = (dogs || []).map(dog => dog.id).filter(Boolean);
    if (!dogIds.length) return 0;

    const weekStart = getStartOfCurrentWeek().toISOString();

    const [{ data: pointDonations, error: pointError }, { data: cardDonations, error: cardError }] = await Promise.all([
        supabaseClient
            .from("donations")
            .select("eur_amount")
            .in("dog_id", dogIds)
            .gte("created_at", weekStart),
        supabaseClient
            .from("card_donations")
            .select("eur_amount")
            .in("dog_id", dogIds)
            .gte("created_at", weekStart)
    ]);

    if (pointError) throw pointError;
    if (cardError) throw cardError;

    const totalPoints = (pointDonations || []).reduce((sum, donation) => {
        return sum + Number(donation.eur_amount || 0);
    }, 0);

    const totalCards = (cardDonations || []).reduce((sum, donation) => {
        return sum + Number(donation.eur_amount || 0);
    }, 0);

    return totalPoints + totalCards;
}

async function loadTopWalker() {
    const context = await getCurrentShelter();
    if (!context) return null;

    const { shelter } = context;

    const { data, error } = await supabaseClient
        .from("walks")
        .select(`
            profile_id,
            profiles (
                id,
                name,
                email,
                avatar_url
            )
        `)
        .eq("shelter_id", shelter.id)
        .eq("status", "finished");

    if (error) throw error;

    if (!data || data.length === 0) {
        return null;
    }

    const counter = new Map();

    data.forEach(walk => {
        const profileId = walk.profile_id;
        const profile = Array.isArray(walk.profiles) ? walk.profiles[0] : walk.profiles;

        if (!profileId || !profile) return;

        if (!counter.has(profileId)) {
            counter.set(profileId, {
                profile,
                walksCount: 0
            });
        }

        counter.get(profileId).walksCount += 1;
    });

    const sorted = [...counter.values()].sort((a, b) => b.walksCount - a.walksCount);

    return sorted[0] || null;
}

function renderTopWalker(topWalker) {
    if (!topWalkerContent) return;

    if (!topWalker) {
        topWalkerContent.innerHTML = `
            <div class="top-walker-empty">
                Todavía no hay suficientes paseos para destacar a una persona.
            </div>
        `;
        return;
    }

    const profile = topWalker.profile || {};
    const walksCount = topWalker.walksCount || 0;
    const textWalks = walksCount === 1 ? "1 paseo con tus perros" : `${walksCount} paseos con tus perros`;

    topWalkerContent.innerHTML = `
        <div class="top-walker-box">
            <div class="top-walker-inner">
                <div class="top-walker-image-wrap">
                    <img
                        class="top-walker-image"
                        src="${safePhoto(profile.avatar_url, DEFAULT_PROFILE_PHOTO)}"
                        alt="${escapeHtml(profile.name || "Usuario")}"
                        onerror="this.src='${DEFAULT_PROFILE_PHOTO}'"
                    />
                    <div class="top-walker-badge">${textWalks}</div>
                </div>

                <div class="top-walker-info">
                    <div class="top-walker-name">${escapeHtml(profile.name || "Usuario sin nombre")}</div>
                    <div class="top-walker-email">${escapeHtml(profile.email || "Sin correo")}</div>
                </div>
            </div>
        </div>
    `;
}

async function initDashboard() {
    try {
        const dogs = await loadDogsForDashboard();
        const weeklyRaised = await loadWeeklyRaisedForDogs(dogs);
        const recentWalks = await loadRecentWalks();
        const topWalker = await loadTopWalker();
        const favoriteDog = await loadFavoriteDog();

        renderStats(dogs, weeklyRaised);
        renderBreedSection(dogs);
        renderDonationsSection(dogs);
        renderWalksSection(recentWalks);
        renderFavoriteDog(favoriteDog);
        renderTopWalker(topWalker);

    } catch (error) {
        console.error("Error cargando dashboard:", error);

        if (breedLegend) {
            breedLegend.innerHTML = `<div class="empty-state">No se pudo cargar la información de razas.</div>`;
        }

        if (donationsList) {
            donationsList.innerHTML = `<div class="empty-state">No se pudo cargar la información de donaciones.</div>`;
        }

        if (walksList) {
            walksList.innerHTML = `<div class="empty-state">No se pudo cargar la información de paseos.</div>`;
        }

        if (favoriteDogContent) {
            favoriteDogContent.innerHTML = `
                <div class="favorite-dog-empty">
                    No se pudo cargar el perro favorito.
                </div>
            `;
        }

        if (topWalkerContent) {
            topWalkerContent.innerHTML = `
                <div class="top-walker-empty">
                    No se pudo cargar la persona más activa.
                </div>
            `;
        }
    } finally {
        showDashboardPageContent();
    }
}
