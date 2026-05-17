const SUPABASE_URL = "https://nbcxqbooivodgzjtmqgf.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_3UHnHjCDgviDJP2GfsrRHg_SxIlrW_A";

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const DEFAULT_DOG_PHOTO = "assets/images/default-dog.png";
const DEFAULT_SHELTER_PHOTO = "assets/images/default-shelter.png";
const DEFAULT_USER_PHOTO = "images/default-user.svg";

const params = new URLSearchParams(window.location.search);
const dogId = params.get("id");

/* -------------------- Topbar -------------------- */
const backToDogsBtn = document.getElementById("backToDogsBtn");
const backToDogsInlineBtn = document.getElementById("backToDogsInlineBtn");
const topbarTitle = document.getElementById("topbarTitle");
const topbarShelterName = document.getElementById("topbarShelterName");
const topbarShelterEmail = document.getElementById("topbarShelterEmail");
const topbarShelterPhoto = document.getElementById("topbarShelterPhoto");
const detailPageLoader = document.getElementById("detailPageLoader");

/* -------------------- Hero perro -------------------- */
const dogPhoto = document.getElementById("dogPhoto");
const dogNameEl = document.getElementById("dogName");
const dogBreedEl = document.getElementById("dogBreed");
const dogAgeEl = document.getElementById("dogAge");
const dogWalkableBadge = document.getElementById("dogWalkableBadge");
const dogShelterText = document.getElementById("dogShelterText");
const dogExtraText = document.getElementById("dogExtraText");
const dogDescription = document.getElementById("dogDescription");
const dogStory = document.getElementById("dogStory");
const dogInlineDetails = document.getElementById("dogInlineDetails");
const dogDescriptionInline = document.getElementById("dogDescriptionInline");
const dogStoryInline = document.getElementById("dogStoryInline");
const dogInfoGrid = document.getElementById("dogInfoGrid");

/* -------------------- Toolbar paseos -------------------- */
const walkModeToolbar = document.getElementById("walkModeToolbar");
const modeDayBtn = document.getElementById("modeDayBtn");
const modeWeekBtn = document.getElementById("modeWeekBtn");
const modeMonthBtn = document.getElementById("modeMonthBtn");

const dayPickerBox = document.getElementById("dayPickerBox");
const weekPickerBox = document.getElementById("weekPickerBox");
const monthPickerBox = document.getElementById("monthPickerBox");

const dayPicker = document.getElementById("dayPicker");
const weekPicker = document.getElementById("weekPicker");
const monthPicker = document.getElementById("monthPicker");
const noWalksLabel = document.getElementById("noWalksLabel");
const noDonationsLabel = document.getElementById("noDonationsLabel");

/* -------------------- Paseos -------------------- */
const walkStatsSection = document.getElementById("walkStatsSection");
const analyticsSection = document.getElementById("analyticsSection");
const walkDetailsSection = document.getElementById("walkDetailsSection");

const statWalksCount = document.getElementById("statWalksCount");
const statWalksLabel = document.getElementById("statWalksLabel");
const statKm = document.getElementById("statKm");
const statKmLabel = document.getElementById("statKmLabel");
const statTime = document.getElementById("statTime");
const statTimeLabel = document.getElementById("statTimeLabel");

const analyticsTitle = document.getElementById("analyticsTitle");
const analyticsSubtitle = document.getElementById("analyticsSubtitle");
const activityChartContainer = document.getElementById("activityChartContainer");

const detailsTableTitle = document.getElementById("detailsTableTitle");
const detailsTableSubtitle = document.getElementById("detailsTableSubtitle");
const dayDetailsTable = document.getElementById("dayDetailsTable");
const periodDetailsTable = document.getElementById("periodDetailsTable");
const dayDetailsBody = document.getElementById("dayDetailsBody");
const periodColumnTitle = document.getElementById("periodColumnTitle");
const periodDetailsBody = document.getElementById("periodDetailsBody");

/* -------------------- Donaciones -------------------- */
const donationsSection = document.getElementById("donationsSection");
const donationsTableSection = document.getElementById("donationsTableSection");
const donationPercent = document.getElementById("donationPercent");
const donationStatus = document.getElementById("donationStatus");
const donationTotalBox = document.getElementById("donationTotalBox");
const donationDonut = document.getElementById("donationDonut");
const donationCountValue = document.getElementById("donationCountValue");
const pointsDonationValue = document.getElementById("pointsDonationValue");
const moneyDonationValue = document.getElementById("moneyDonationValue");
const donationsTableBody = document.getElementById("donationsTableBody");

const donationCollectCard = document.getElementById("donationCollectCard");
const collectOverlay = document.getElementById("collectOverlay");
const collectFundsBtn = document.getElementById("collectFundsBtn");
const bankDataWarning = document.getElementById("bankDataWarning");
const collectInfoModal = document.getElementById("collectInfoModal");
const collectInfoClose = document.getElementById("collectInfoClose");
const donationSideColumn = document.getElementById("donationSideColumn");

const donationMetricsGrid = document.getElementById("donationMetricsGrid");
const invoiceCard = document.getElementById("invoiceCard");
const invoiceUploadBox = document.getElementById("invoiceUploadBox");
const invoiceFileInput = document.getElementById("invoiceFileInput");
const invoicePreview = document.getElementById("invoicePreview");
const invoiceFileName = document.getElementById("invoiceFileName");
const invoiceUploader = document.getElementById("uploader-pdf");
const uploadInvoiceBtn = document.getElementById("uploadInvoiceBtn");
const invoiceFeedback = document.getElementById("invoiceFeedback");

const replaceInvoiceBtn = document.getElementById("replaceInvoiceBtn");

/* -------------------- Estado -------------------- */
let currentDog = null;
let currentShelter = null;
let allWalks = [];
let profilesMap = {};
let currentMode = "day";

let allPointDonations = [];
let allCardDonations = [];
let donationProfilesMap = {};
let collectionConfirmed = false;
let currentInvoice = null;

function getCollectionStateKey() {
    return currentDog?.id ? `walkpaws_collection_confirmed_${currentDog.id}` : null;
}

function persistCollectionConfirmed(value) {
    const key = getCollectionStateKey();
    if (!key) return;

    try {
        if (value) {
            sessionStorage.setItem(key, "true");
        } else {
            sessionStorage.removeItem(key);
        }
    } catch (error) {
        console.warn("No se pudo guardar el estado de recogida:", error);
    }
}

function restoreCollectionConfirmed() {
    const key = getCollectionStateKey();
    if (!key) return false;

    try {
        collectionConfirmed = sessionStorage.getItem(key) === "true";
    } catch (error) {
        console.warn("No se pudo leer el estado de recogida:", error);
        collectionConfirmed = false;
    }

    return collectionConfirmed;
}

/* -------------------- Helpers -------------------- */

function safeImage(url, fallback) {
    return url || fallback;
}

function formatDate(dateString) {
    if (!dateString) return "-";

    return new Date(dateString).toLocaleDateString("es-ES", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    });
}

function formatDateTime(dateString) {
    if (!dateString) return "-";

    return new Date(dateString).toLocaleString("es-ES", {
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

function formatCurrency(value) {
    return `${Number(value || 0).toFixed(2).replace(".", ",")} €`;
}

function calculateAge(ageYears, birthDate) {
    if (ageYears !== null && ageYears !== undefined && ageYears !== "") {
        return `${ageYears} años`;
    }

    if (!birthDate) return "-";

    const birth = new Date(birthDate);
    const today = new Date();

    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        age--;
    }

    return `${age} años`;
}

function translateSex(sex) {
    if (sex === "male") return "Macho";
    if (sex === "female") return "Hembra";
    return "Desconocido";
}

function getFullName(profile) {
    if (!profile) return "Usuario sin nombre";
    return profile.name || "Usuario sin nombre";
}

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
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

    const simple = new Date(year, 0, 1 + (week - 1) * 7);
    const day = simple.getDay();
    const isoWeekStart = new Date(simple);

    if (day <= 4) {
        isoWeekStart.setDate(simple.getDate() - simple.getDay() + 1);
    } else {
        isoWeekStart.setDate(simple.getDate() + 8 - simple.getDay());
    }

    isoWeekStart.setHours(0, 0, 0, 0);

    const isoWeekEnd = new Date(isoWeekStart);
    isoWeekEnd.setDate(isoWeekStart.getDate() + 6);
    isoWeekEnd.setHours(23, 59, 59, 999);

    return { start: isoWeekStart, end: isoWeekEnd };
}

function getMonthRange(monthValue) {
    if (!monthValue) return null;

    const [year, month] = monthValue.split("-").map(Number);
    if (!year || !month) return null;

    const start = new Date(year, month - 1, 1, 0, 0, 0, 0);
    const end = new Date(year, month, 0, 23, 59, 59, 999);
    return { start, end };
}

function setEmptyChart(message) {
    if (!activityChartContainer) return;
    activityChartContainer.innerHTML = escapeHtml(message);
}

/* -------------------- Mostrar / ocultar secciones -------------------- */

function hideWalkSections() {
    walkStatsSection?.classList.add("hidden");
    analyticsSection?.classList.add("hidden");
    walkDetailsSection?.classList.add("hidden");
}

function showWalkSections() {
    walkStatsSection?.classList.remove("hidden");
    analyticsSection?.classList.remove("hidden");
    walkDetailsSection?.classList.remove("hidden");
}

function hideNoWalksLabel() {
    noWalksLabel?.classList.add("hidden");
}

function showNoWalksLabel() {
    noWalksLabel?.classList.remove("hidden");
}

function hideWalkToolbar() {
    walkModeToolbar?.classList.add("hidden");
    hideNoWalksLabel();
    dogInlineDetails?.classList.remove("hidden");
    dogInfoGrid?.classList.add("hidden");
}

function showWalkToolbar() {
    walkModeToolbar?.classList.remove("hidden");
    dogInlineDetails?.classList.add("hidden");
    dogInfoGrid?.classList.remove("hidden");
}

function hideDonationSections() {
    donationsSection?.classList.add("hidden");
    donationsTableSection?.classList.add("hidden");
}

function showDonationSections() {
    donationsSection?.classList.remove("hidden");
    donationsTableSection?.classList.remove("hidden");
}

function hideNoDonationsLabel() {
    noDonationsLabel?.classList.add("hidden");
}

function showNoDonationsLabel() {
    noDonationsLabel?.classList.remove("hidden");
}

function placeNoWalksLabelBelowInfo() {
    if (!noWalksLabel || !dogInfoGrid?.parentNode) {
        return;
    }

    dogInfoGrid.insertAdjacentElement("afterend", noWalksLabel);
}

/* -------------------- Supabase -------------------- */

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

    return shelter;
}

async function getDogById(id, shelterId) {
    const { data, error } = await supabaseClient
        .from("dogs")
        .select("*")
        .eq("id", id)
        .eq("shelter_id", shelterId)
        .single();

    if (error) throw error;

    return data;
}

async function getWalksByDogId(id) {
    const { data, error } = await supabaseClient
        .from("walks")
        .select("id, dog_id, profile_id, started_at, duration_seconds, distance_km, points_earned")
        .eq("dog_id", id)
        .order("started_at", { ascending: false });

    if (error) throw error;

    return data || [];
}

async function getProfilesByIds(profileIds) {
    if (!profileIds.length) return {};

    const { data, error } = await supabaseClient
        .from("profiles")
        .select("id, name, email, avatar_url")
        .in("id", profileIds);

    if (error) throw error;

    return (data || []).reduce((acc, profile) => {
        acc[profile.id] = profile;
        return acc;
    }, {});
}

async function getPointDonationsByDogId(id) {
    const { data, error } = await supabaseClient
        .from("donations")
        .select("id, profile_id, dog_id, points_spent, eur_amount, created_at")
        .eq("dog_id", id)
        .order("created_at", { ascending: false });

    if (error) throw error;

    return data || [];
}

async function getCardDonationsByDogId(id) {
    const { data, error } = await supabaseClient
        .from("card_donations")
        .select("id, profile_id, dog_id, eur_amount, card_last4, created_at")
        .eq("dog_id", id)
        .order("created_at", { ascending: false });

    if (error) throw error;

    return data || [];
}

async function getLatestInvoiceForDog() {
    if (!currentShelter?.id || !currentDog?.id) {
        return null;
    }

    const { data, error } = await supabaseClient
        .from("invoices")
        .select("*")
        .eq("shelter_id", currentShelter.id)
        .eq("dog_id", currentDog.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

    if (error) throw error;

    currentInvoice = data || null;
    return currentInvoice;
}

async function saveInvoiceRecord(invoiceData) {
    if (!currentShelter?.id || !currentDog?.id) {
        throw new Error("No se ha encontrado el refugio o el perro actual.");
    }

    const payload = {
        shelter_id: currentShelter.id,
        dog_id: currentDog.id,
        file_url: invoiceData.publicUrl,
        file_name: invoiceData.fileName,
        status: "pending"
    };

    const query = currentInvoice?.id
        ? supabaseClient.from("invoices").update(payload).eq("id", currentInvoice.id)
        : supabaseClient.from("invoices").insert([payload]);

    const { data, error } = await query.select().single();

    if (error) throw error;

    currentInvoice = data;
    return data;
}

async function uploadInvoiceToStorage(file) {
    if (!currentShelter?.id || !currentDog?.id) {
        throw new Error("Faltan datos del refugio o del perro.");
    }

    const INVOICE_BUCKET = "shelter-bill";

    const extension = file.name.split(".").pop()?.toLowerCase() || "pdf";
    const safeName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;
    const filePath = `shelters/${currentShelter.id}/invoices/${currentDog.id}/${safeName}`;

    const { error: uploadError } = await supabaseClient.storage
        .from(INVOICE_BUCKET)
        .upload(filePath, file, {
            upsert: true
        });

    if (uploadError) throw uploadError;

    const { data: publicUrlData } = supabaseClient.storage
        .from(INVOICE_BUCKET)
        .getPublicUrl(filePath);

    return {
        filePath,
        publicUrl: publicUrlData?.publicUrl || null,
        fileName: file.name
    };
}
/* -------------------- Render topbar y perro -------------------- */

function renderTopbar(shelter) {
    const topBarData = {
        title: topbarTitle?.textContent || "Detalle del perro",
        name: shelter.name || "Refugio",
        email: shelter.contact_email || "",
        photo: safeImage(shelter.photo_url, DEFAULT_SHELTER_PHOTO)
    };

    setCachedTopBar(topBarData);
    loadTopBar(topBarData);
}

function hideDetailPageLoader() {
    detailPageLoader?.classList.add("hidden");
}

function renderDogInfo(dog, shelter) {
    document.title = `${dog.name || "Perro"} - WalkPaws`;

    if (topbarTitle) {
        topbarTitle.textContent = dog.name || "Detalle del perro";
    }

    if (dogPhoto) {
        dogPhoto.src = dog.photo_url || DEFAULT_DOG_PHOTO;
        dogPhoto.alt = dog.name || "Perro";
        dogPhoto.onerror = function () {
            this.src = DEFAULT_DOG_PHOTO;
        };
    }

    const descriptionText = dog.description || "Este perro no tiene descripción todavía.";
    const storyText = dog.story || "Todavía no hay historia registrada para este perro.";

    if (dogNameEl) dogNameEl.textContent = dog.name || "Sin nombre";
    if (dogBreedEl) dogBreedEl.textContent = dog.breed || "Raza no indicada";
    if (dogAgeEl) dogAgeEl.textContent = calculateAge(dog.age_years, dog.birth_date);
    if (dogDescription) dogDescription.textContent = descriptionText;
    if (dogStory) dogStory.textContent = storyText;
    if (dogDescriptionInline) dogDescriptionInline.textContent = descriptionText;
    if (dogStoryInline) dogStoryInline.textContent = storyText;

    if (dogWalkableBadge) {
        const walkable = !!dog.is_walkable;
        dogWalkableBadge.classList.toggle("walkable", walkable);
        dogWalkableBadge.classList.toggle("nowalk", !walkable);
        dogWalkableBadge.innerHTML = walkable
            ? '<i class="fas fa-heart"></i> Paseable'
            : '<i class="fas fa-pause-circle"></i> No paseable';
    }

    if (dogShelterText) {
        const details = [
            shelter.name || "Refugio",
            translateSex(dog.sex),
            dog.birth_date ? `Nacimiento: ${formatDate(dog.birth_date)}` : null,
            dog.is_active ? "Visible" : "No visible",
            dog.is_disabled ? "Necesitado" : "Estable"
        ].filter(Boolean);

        if (dog.is_disabled && dog.disability_diagnosis) {
            details.push(`Estado: ${dog.disability_diagnosis}`);
        }

        dogShelterText.textContent = details.join(" · ");
    }

    if (dogShelterText) {
        const primaryDetails = [
            shelter.name || "Refugio",
            translateSex(dog.sex),
            dog.birth_date ? `Nacimiento: ${formatDate(dog.birth_date)}` : null
        ].filter(Boolean);

        const secondaryDetails = [
            dog.is_active ? "Visible" : "No visible",
            dog.is_disabled ? "Necesitado" : "Estable"
        ].filter(Boolean);

        if (dog.is_disabled && dog.disability_diagnosis) {
            secondaryDetails.push(`Estado: ${dog.disability_diagnosis}`);
        }

        dogShelterText.textContent = primaryDetails.join(" · ");

        if (dogExtraText) {
            dogExtraText.textContent = secondaryDetails.join(" · ");
            dogExtraText.classList.toggle("hidden", secondaryDetails.length === 0);
        }
    }

    if (!dog.is_walkable) {
        hideWalkToolbar();
        hideWalkSections();
    } else {
        showWalkToolbar();
    }
}

/* -------------------- Gráfico de paseos -------------------- */

function renderBarChart(items, unitLabel) {
    if (!items.length) {
        setEmptyChart("No hay actividad registrada en este periodo.");
        return;
    }

    if (!activityChartContainer) return;

    const maxValue = Math.max(...items.map(item => item.value), 1);

    const bars = items.map(item => {
        const height = Math.max(12, Math.round((item.value / maxValue) * 160));

        return `
            <div style="flex:1; min-width:48px; display:flex; flex-direction:column; align-items:center; gap:10px;">
                <div style="font-size:12px; color:#6f7673; font-weight:600;">${escapeHtml(item.displayValue)}</div>
                <div style="width:100%; max-width:58px; height:${height}px; border-radius:16px 16px 8px 8px; background:linear-gradient(180deg,#66bb6a 0%,#2e7d32 100%); box-shadow:0 10px 18px rgba(46,125,50,0.18);"></div>
                <div style="font-size:12px; color:#2f3431; font-weight:700; text-align:center;">${escapeHtml(item.label)}</div>
            </div>
        `;
    }).join("");

    activityChartContainer.innerHTML = `
        <div style="width:100%; display:flex; flex-direction:column; gap:18px;">
            <div style="font-size:13px; color:#7b847f;">${escapeHtml(unitLabel)}</div>
            <div style="display:flex; align-items:flex-end; gap:14px; min-height:220px; width:100%;">
                ${bars}
            </div>
        </div>
    `;
}

function formatMetersLabel(valueMeters) {
    const safeValue = Math.max(0, Number(valueMeters || 0));

    if (safeValue >= 1000) {
        return `${(safeValue / 1000).toFixed(1)} km`;
    }

    return `${Math.round(safeValue)} m`;
}

function renderDayTimelineChart(walks) {
    if (!activityChartContainer) return;

    const startHour = 9;
    const endHour = 21;
    const hourSlots = [];

    for (let hour = startHour; hour <= endHour; hour += 1) {
        hourSlots.push({
            hour,
            label: `${String(hour).padStart(2, "0")}:00`,
            valueMeters: 0
        });
    }

    walks.forEach(walk => {
        const date = new Date(walk.started_at);
        const hour = date.getHours();
        const slot = hourSlots.find(item => item.hour === hour);

        if (slot) {
            slot.valueMeters += Number(walk.distance_km || 0) * 1000;
        }
    });

    const maxValue = Math.max(...hourSlots.map(item => item.valueMeters), 100);
    const axisValues = [maxValue, maxValue * 0.75, maxValue * 0.5, maxValue * 0.25, 0];

    const bars = hourSlots.map(item => {
        const heightPercent = maxValue > 0 ? (item.valueMeters / maxValue) * 100 : 0;
        const barHeight = item.valueMeters > 0 ? Math.max(heightPercent, 3) : 0;

        return `
            <div style="flex:1; min-width:0; display:flex; flex-direction:column; align-items:center; gap:10px;">
                <div style="height:18px; font-size:11px; color:#6f7673; font-weight:700; text-align:center;">
                    ${item.valueMeters > 0 ? escapeHtml(formatMetersLabel(item.valueMeters)) : "&nbsp;"}
                </div>
                <div style="position:relative; width:100%; height:220px; display:flex; align-items:flex-end; justify-content:center;">
                    <div style="width:min(100%, 34px); height:${barHeight}%; min-height:${item.valueMeters > 0 ? "10px" : "0"}; border-radius:14px 14px 6px 6px; background:${item.valueMeters > 0 ? "linear-gradient(180deg,#66bb6a 0%,#2e7d32 100%)" : "#dfe7e2"}; box-shadow:${item.valueMeters > 0 ? "0 10px 18px rgba(46,125,50,0.18)" : "none"};"></div>
                </div>
                <div style="font-size:12px; color:#4a534e; font-weight:700; text-align:center;">${escapeHtml(item.label)}</div>
            </div>
        `;
    }).join("");

    const axisLabels = axisValues.map(value => `
        <div style="height:55px; display:flex; align-items:flex-end; justify-content:flex-end; font-size:11px; color:#7b847f; font-weight:700;">
            ${escapeHtml(formatMetersLabel(value))}
        </div>
    `).join("");

    activityChartContainer.innerHTML = `
        <div style="width:100%; display:flex; flex-direction:column; gap:18px;">
            <div style="font-size:13px; color:#7b847f;">Distancia recorrida por hora</div>
            <div style="display:grid; grid-template-columns:72px 1fr; gap:18px; align-items:end;">
                <div style="display:flex; flex-direction:column; justify-content:space-between; height:278px;">
                    ${axisLabels}
                </div>
                <div style="position:relative; min-height:278px; padding-top:4px;">
                    <div style="position:absolute; inset:22px 0 28px 0; display:grid; grid-template-rows:repeat(4, 1fr); pointer-events:none;">
                        <div style="border-top:1px dashed #d8e2dc;"></div>
                        <div style="border-top:1px dashed #d8e2dc;"></div>
                        <div style="border-top:1px dashed #d8e2dc;"></div>
                        <div style="border-top:1px dashed #d8e2dc;"></div>
                    </div>
                    <div style="position:relative; display:flex; align-items:flex-end; gap:10px; min-height:278px;">
                        ${bars}
                    </div>
                </div>
            </div>
        </div>
    `;
}

function renderWeekTimelineChart(walks) {
    if (!activityChartContainer) return;

    const daySlots = [
        { day: 1, label: "Lunes", valueMeters: 0 },
        { day: 2, label: "Martes", valueMeters: 0 },
        { day: 3, label: "Miércoles", valueMeters: 0 },
        { day: 4, label: "Jueves", valueMeters: 0 },
        { day: 5, label: "Viernes", valueMeters: 0 },
        { day: 6, label: "Sábado", valueMeters: 0 },
        { day: 0, label: "Domingo", valueMeters: 0 }
    ];

    walks.forEach(walk => {
        const date = new Date(walk.started_at);
        const day = date.getDay();
        const slot = daySlots.find(item => item.day === day);

        if (slot) {
            slot.valueMeters += Number(walk.distance_km || 0) * 1000;
        }
    });

    const maxValue = Math.max(...daySlots.map(item => item.valueMeters), 100);
    const axisValues = [maxValue, maxValue * 0.75, maxValue * 0.5, maxValue * 0.25, 0];

    const bars = daySlots.map(item => {
        const heightPercent = maxValue > 0 ? (item.valueMeters / maxValue) * 100 : 0;
        const barHeight = item.valueMeters > 0 ? Math.max(heightPercent, 3) : 0;

        return `
            <div style="flex:1; min-width:0; display:flex; flex-direction:column; align-items:center; gap:10px;">
                <div style="height:18px; font-size:11px; color:#6f7673; font-weight:700; text-align:center;">
                    ${item.valueMeters > 0 ? escapeHtml(formatMetersLabel(item.valueMeters)) : "&nbsp;"}
                </div>
                <div style="position:relative; width:100%; height:220px; display:flex; align-items:flex-end; justify-content:center;">
                    <div style="width:min(100%, 40px); height:${barHeight}%; min-height:${item.valueMeters > 0 ? "10px" : "0"}; border-radius:14px 14px 6px 6px; background:${item.valueMeters > 0 ? "linear-gradient(180deg,#66bb6a 0%,#2e7d32 100%)" : "#dfe7e2"}; box-shadow:${item.valueMeters > 0 ? "0 10px 18px rgba(46,125,50,0.18)" : "none"};"></div>
                </div>
                <div style="font-size:12px; color:#4a534e; font-weight:700; text-align:center;">${escapeHtml(item.label)}</div>
            </div>
        `;
    }).join("");

    const axisLabels = axisValues.map(value => `
        <div style="height:55px; display:flex; align-items:flex-end; justify-content:flex-end; font-size:11px; color:#7b847f; font-weight:700;">
            ${escapeHtml(formatMetersLabel(value))}
        </div>
    `).join("");

    activityChartContainer.innerHTML = `
        <div style="width:100%; display:flex; flex-direction:column; gap:18px;">
            <div style="font-size:13px; color:#7b847f;">Distancia total por día de la semana</div>
            <div style="display:grid; grid-template-columns:72px 1fr; gap:18px; align-items:end;">
                <div style="display:flex; flex-direction:column; justify-content:space-between; height:278px;">
                    ${axisLabels}
                </div>
                <div style="position:relative; min-height:278px; padding-top:4px;">
                    <div style="position:absolute; inset:22px 0 28px 0; display:grid; grid-template-rows:repeat(4, 1fr); pointer-events:none;">
                        <div style="border-top:1px dashed #d8e2dc;"></div>
                        <div style="border-top:1px dashed #d8e2dc;"></div>
                        <div style="border-top:1px dashed #d8e2dc;"></div>
                        <div style="border-top:1px dashed #d8e2dc;"></div>
                    </div>
                    <div style="position:relative; display:flex; align-items:flex-end; gap:10px; min-height:278px;">
                        ${bars}
                    </div>
                </div>
            </div>
        </div>
    `;
}

function renderMonthWeeksChart(walks) {
    if (!activityChartContainer) return;

    const monthValue = monthPicker?.value;
    if (!monthValue) {
        setEmptyChart("No hay mes seleccionado.");
        return;
    }

    const [year, month] = monthValue.split("-").map(Number);
    if (!year || !month) {
        setEmptyChart("No se pudo calcular el mes seleccionado.");
        return;
    }

    const daysInMonth = new Date(year, month, 0).getDate();
    const totalWeeks = Math.max(1, Math.floor(daysInMonth / 7));
    const weekSlots = Array.from({ length: totalWeeks }, (_, index) => ({
        week: index + 1,
        label: `Semana ${index + 1}`,
        valueKm: 0
    }));

    walks.forEach(walk => {
        const date = new Date(walk.started_at);
        const dayOfMonth = date.getDate();
        const rawWeekIndex = Math.floor((dayOfMonth - 1) / 7);
        const weekIndex = Math.min(rawWeekIndex, totalWeeks - 1);

        if (weekSlots[weekIndex]) {
            weekSlots[weekIndex].valueKm += Number(walk.distance_km || 0);
        }
    });

    const maxValue = Math.max(...weekSlots.map(item => item.valueKm), 0.1);
    const axisValues = [maxValue, maxValue * 0.75, maxValue * 0.5, maxValue * 0.25, 0];

    const bars = weekSlots.map(item => {
        const heightPercent = maxValue > 0 ? (item.valueKm / maxValue) * 100 : 0;
        const barHeight = item.valueKm > 0 ? Math.max(heightPercent, 3) : 0;

        return `
            <div style="flex:1; min-width:0; display:flex; flex-direction:column; align-items:center; gap:10px;">
                <div style="height:18px; font-size:11px; color:#6f7673; font-weight:700; text-align:center;">
                    ${item.valueKm > 0 ? escapeHtml(formatKm(item.valueKm)) : "&nbsp;"}
                </div>
                <div style="position:relative; width:100%; height:220px; display:flex; align-items:flex-end; justify-content:center;">
                    <div style="width:min(100%, 52px); height:${barHeight}%; min-height:${item.valueKm > 0 ? "10px" : "0"}; border-radius:14px 14px 6px 6px; background:${item.valueKm > 0 ? "linear-gradient(180deg,#66bb6a 0%,#2e7d32 100%)" : "#dfe7e2"}; box-shadow:${item.valueKm > 0 ? "0 10px 18px rgba(46,125,50,0.18)" : "none"};"></div>
                </div>
                <div style="font-size:12px; color:#4a534e; font-weight:700; text-align:center;">${escapeHtml(item.label)}</div>
            </div>
        `;
    }).join("");

    const axisLabels = axisValues.map(value => `
        <div style="height:55px; display:flex; align-items:flex-end; justify-content:flex-end; font-size:11px; color:#7b847f; font-weight:700;">
            ${escapeHtml(formatKm(value))}
        </div>
    `).join("");

    activityChartContainer.innerHTML = `
        <div style="width:100%; display:flex; flex-direction:column; gap:18px;">
            <div style="font-size:13px; color:#7b847f;">Kilómetros totales por semana del mes</div>
            <div style="display:grid; grid-template-columns:72px 1fr; gap:18px; align-items:end;">
                <div style="display:flex; flex-direction:column; justify-content:space-between; height:278px;">
                    ${axisLabels}
                </div>
                <div style="position:relative; min-height:278px; padding-top:4px;">
                    <div style="position:absolute; inset:22px 0 28px 0; display:grid; grid-template-rows:repeat(4, 1fr); pointer-events:none;">
                        <div style="border-top:1px dashed #d8e2dc;"></div>
                        <div style="border-top:1px dashed #d8e2dc;"></div>
                        <div style="border-top:1px dashed #d8e2dc;"></div>
                        <div style="border-top:1px dashed #d8e2dc;"></div>
                    </div>
                    <div style="position:relative; display:flex; align-items:flex-end; gap:12px; min-height:278px;">
                        ${bars}
                    </div>
                </div>
            </div>
        </div>
    `;
}

/* -------------------- Donaciones -------------------- */

function buildUnifiedDonations(pointDonations, cardDonations) {
    const pointsRows = pointDonations.map(item => ({
        id: item.id,
        profile_id: item.profile_id,
        created_at: item.created_at,
        type: "points",
        points_spent: Number(item.points_spent || 0),
        eur_amount: Number(item.eur_amount || 0)
    }));

    const moneyRows = cardDonations.map(item => ({
        id: item.id,
        profile_id: item.profile_id,
        created_at: item.created_at,
        type: "money",
        points_spent: 0,
        eur_amount: Number(item.eur_amount || 0),
        card_last4: item.card_last4 || null
    }));

    return [...pointsRows, ...moneyRows].sort(
        (a, b) => new Date(b.created_at) - new Date(a.created_at)
    );
}

function shelterHasBankData() {
    const holder = currentShelter?.account_holder_name?.trim?.() || "";
    const iban = currentShelter?.iban?.trim?.() || "";
    return holder !== "" && iban !== "";
}

function getDonationProgressInfo() {
    const totalMoneyFromPoints = allPointDonations.reduce((sum, item) => sum + Number(item.eur_amount || 0), 0);
    const totalMoneyFromCard = allCardDonations.reduce((sum, item) => sum + Number(item.eur_amount || 0), 0);
    const totalAmount = totalMoneyFromPoints + totalMoneyFromCard;

    const goal = Number(currentDog?.donation_goal_eur || 0);
    const percent = goal > 0 ? Math.min((totalAmount / goal) * 100, 100) : 0;

    return {
        totalAmount,
        goal,
        percent,
        completed: goal > 0 && percent >= 100
    };
}

function renderDonationGauge(totalAmount, targetAmount = 0) {
    const safeTarget = Number(targetAmount || 0);
    const percent = safeTarget > 0
        ? Math.min((totalAmount / safeTarget) * 100, 100)
        : 0;

    if (donationDonut) {
        donationDonut.style.setProperty("--percent", percent.toFixed(1));
    }

    if (donationPercent) {
        donationPercent.textContent = `${percent.toFixed(1)}%`;
    }

    if (donationStatus) {
        if (safeTarget <= 0) {
            donationStatus.textContent = "Sin objetivo";
        } else if (percent >= 100) {
            donationStatus.textContent = "Objetivo alcanzado";
        } else if (percent >= 70) {
            donationStatus.textContent = "Muy buen progreso";
        } else if (percent >= 35) {
            donationStatus.textContent = "En progreso";
        } else if (percent > 0) {
            donationStatus.textContent = "Inicio de recaudación";
        } else {
            donationStatus.textContent = "Sin donaciones";
        }
    }

    if (donationTotalBox) {
        donationTotalBox.innerHTML = `
            <div>Total recaudado: ${formatCurrency(totalAmount)}</div>
            <div style="font-size:13px; font-weight:600; margin-top:6px; color:#6f7673;">
                Objetivo total: ${safeTarget > 0 ? formatCurrency(safeTarget) : "No definido"}
            </div>
        `;
    }
}

function resetInvoiceSelectionUI() {
    invoiceUploader?.clear?.();

    if (invoiceFileInput) {
        invoiceFileInput.value = "";
    }

    if (invoiceFileName) {
        invoiceFileName.textContent = "Ningún archivo seleccionado";
    }

    if (invoicePreview) {
        invoicePreview.innerHTML = "";
        invoicePreview.classList.add("hidden");
    }

    if (invoiceUploadBox) {
        invoiceUploadBox.classList.remove("hidden");
    }

    if (invoiceFeedback && currentInvoice?.status !== "pending" && currentInvoice?.status !== "approved") {
        invoiceFeedback.classList.add("hidden");
        invoiceFeedback.textContent = "";
        invoiceFeedback.classList.remove("success", "error");
    }

    if (uploadInvoiceBtn) {
        uploadInvoiceBtn.disabled = false;
        uploadInvoiceBtn.textContent = "Subir factura";
    }
}

function renderInvoiceUploaderState() {
    if (!invoiceUploader?.setDocumentPreview) return;

    if (currentInvoice?.file_name) {
        const statusText = currentInvoice.status === "approved"
            ? "Factura aceptada"
            : currentInvoice.status === "rejected"
                ? "Factura rechazada"
                : "Factura subida";

        invoiceUploader.setDocumentPreview(currentInvoice.file_name, statusText);
    } else if (!invoiceUploader.getFile?.()) {
        invoiceUploader.clear?.();
    }
}

function updateDonationCollectUI() {
    const { completed } = getDonationProgressInfo();

    const hasBankData = shelterHasBankData();
    const invoiceStatus = currentInvoice?.status || null;
    const hasInvoiceFlowStarted = collectionConfirmed || !!currentInvoice;
    const canShowCollectButton = completed && hasBankData && !hasInvoiceFlowStarted;

    if (donationCollectCard) {
        donationCollectCard.classList.toggle("ready-to-collect", completed);
        donationCollectCard.classList.toggle("collected", invoiceStatus === "pending" || invoiceStatus === "approved");
    }

    if (collectOverlay) {
        collectOverlay.classList.toggle("hidden", !canShowCollectButton);
    }

    if (collectFundsBtn) {
        collectFundsBtn.disabled = !canShowCollectButton;
    }

    if (bankDataWarning) {
        bankDataWarning.style.display = completed && !hasBankData ? "block" : "none";
    }

    if (donationMetricsGrid) {
        donationMetricsGrid.classList.remove("hidden");
    }

    if (invoiceCard) {
        const shouldShowInvoiceCard = completed && hasBankData && hasInvoiceFlowStarted;
        invoiceCard.classList.toggle("hidden", !shouldShowInvoiceCard);

        if (donationSideColumn) {
            donationSideColumn.classList.toggle("no-invoice", !shouldShowInvoiceCard);
        }
    }

    if (invoiceFileName) {
        if (currentInvoice?.file_name) {
            invoiceFileName.textContent = currentInvoice.file_name;
        } else {
            invoiceFileName.textContent = "Ningún archivo seleccionado";
        }
    }

    renderInvoiceUploaderState();

    if (invoiceFeedback) {
        if (invoiceStatus === "pending") {
            invoiceFeedback.textContent = "Factura enviada. Pendiente de validación por el administrador.";
            invoiceFeedback.classList.remove("hidden", "error");
            invoiceFeedback.classList.add("success");
        } else if (invoiceStatus === "approved") {
            invoiceFeedback.textContent = "Factura aceptada por el administrador.";
            invoiceFeedback.classList.remove("hidden", "error");
            invoiceFeedback.classList.add("success");
        } else if (invoiceStatus === "rejected") {
            invoiceFeedback.textContent = "Factura rechazada. Puedes subir una nueva factura.";
            invoiceFeedback.classList.remove("hidden", "success");
            invoiceFeedback.classList.add("error");
        } else {
            invoiceFeedback.classList.add("hidden");
            invoiceFeedback.textContent = "";
            invoiceFeedback.classList.remove("success", "error");
        }
    }

    if (uploadInvoiceBtn) {
        uploadInvoiceBtn.disabled = invoiceStatus === "pending" || invoiceStatus === "approved";
    }

    if (replaceInvoiceBtn) {
        const shouldShowReplaceButton =
            currentInvoice?.status === "pending" ||
            currentInvoice?.status === "approved" ||
            currentInvoice?.status === "rejected" ||
            !!currentInvoice?.file_name;

        replaceInvoiceBtn.classList.toggle("hidden", !shouldShowReplaceButton);
    }
}

function showInvoiceFeedback(message, type = "success") {
    if (!invoiceFeedback) return;

    invoiceFeedback.textContent = message;
    invoiceFeedback.classList.remove("hidden", "success", "error");
    invoiceFeedback.classList.add(type);
}

function openCollectInfoModal() {
    if (!collectInfoModal) return;

    collectInfoModal.classList.add("is-visible");
    collectInfoModal.setAttribute("aria-hidden", "false");
}

function closeCollectInfoModal() {
    if (!collectInfoModal) return;

    collectInfoModal.classList.remove("is-visible");
    collectInfoModal.setAttribute("aria-hidden", "true");
}

function renderDonationSummary(pointDonations, cardDonations) {
    const unified = buildUnifiedDonations(pointDonations, cardDonations);

    const totalPoints = pointDonations.reduce((sum, item) => sum + Number(item.points_spent || 0), 0);
    const totalMoneyFromPoints = pointDonations.reduce((sum, item) => sum + Number(item.eur_amount || 0), 0);
    const totalMoneyFromCard = cardDonations.reduce((sum, item) => sum + Number(item.eur_amount || 0), 0);
    const totalAmount = totalMoneyFromPoints + totalMoneyFromCard;

    if (donationCountValue) donationCountValue.textContent = String(unified.length);
    if (pointsDonationValue) pointsDonationValue.textContent = `${totalPoints} pts`;
    if (moneyDonationValue) moneyDonationValue.textContent = formatCurrency(totalAmount);

    const donationGoal = Number(currentDog?.donation_goal_eur || 0);
    renderDonationGauge(totalAmount, donationGoal);
    updateDonationCollectUI();
}

function renderDonationsTable(pointDonations, cardDonations) {
    const unified = buildUnifiedDonations(pointDonations, cardDonations);

    if (!donationsTableBody) return;

    if (!unified.length) {
        donationsTableBody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-state">Este perro aÃºn no ha recibido donaciones.</td>
            </tr>
        `;
        return;
    }

    donationsTableBody.innerHTML = unified.map(item => {
        const profile = donationProfilesMap[item.profile_id] || {};
        const avatar = safeImage(profile.avatar_url, DEFAULT_USER_PHOTO);
        const fullName = getFullName(profile);
        const email = profile.email || "-";

        const typeBadge = item.type === "points"
            ? `<span class="donation-type-badge points"><i class="fas fa-coins"></i> Puntos</span>`
            : `<span class="donation-type-badge money"><i class="fas fa-credit-card"></i> Dinero</span>`;

        const contributionText = item.type === "points"
            ? `${item.points_spent} puntos · ${formatCurrency(item.eur_amount)}`
            : `${formatCurrency(item.eur_amount)}`;

        return `
            <tr>
                <td>
                    <div class="person-cell">
                        <img src="${escapeHtml(avatar)}" alt="${escapeHtml(fullName)}" onerror="this.src='${DEFAULT_USER_PHOTO}'" />
                        <div class="person-info">
                            <span class="person-name">${escapeHtml(fullName)}</span>
                        </div>
                    </div>
                </td>
                <td>${escapeHtml(email)}</td>
                <td>${escapeHtml(formatDateTime(item.created_at))}</td>
                <td>${typeBadge}</td>
                <td>${escapeHtml(contributionText)}</td>
            </tr>
        `;
    }).join("");
}

function refreshDonations() {
    if (!currentDog) {
        hideDonationSections();
        hideNoDonationsLabel();
        return;
    }

    const isNeeded = !!currentDog.is_disabled;
    const hasDonations = allPointDonations.length > 0 || allCardDonations.length > 0;

    if (!isNeeded) {
        hideDonationSections();
        hideNoDonationsLabel();
        return;
    }

    if (!hasDonations) {
        hideDonationSections();
        showNoDonationsLabel();
        return;
    }

    hideNoDonationsLabel();
    showDonationSections();
    renderDonationSummary(allPointDonations, allCardDonations);
    renderDonationsTable(allPointDonations, allCardDonations);
}

/* -------------------- Paseos -------------------- */

function setActiveMode(mode) {
    currentMode = mode;

    if (modeDayBtn) modeDayBtn.classList.toggle("active", mode === "day");
    if (modeWeekBtn) modeWeekBtn.classList.toggle("active", mode === "week");
    if (modeMonthBtn) modeMonthBtn.classList.toggle("active", mode === "month");

    if (dayPickerBox) dayPickerBox.classList.toggle("hidden", mode !== "day");
    if (weekPickerBox) weekPickerBox.classList.toggle("hidden", mode !== "week");
    if (monthPickerBox) monthPickerBox.classList.toggle("hidden", mode !== "month");
}

function getFilteredWalks() {
    if (currentMode === "day") {
        const selected = dayPicker?.value ? new Date(dayPicker.value) : new Date();
        const start = startOfDay(selected);
        const end = endOfDay(selected);

        return allWalks.filter(walk => {
            const startedAt = new Date(walk.started_at);
            return startedAt >= start && startedAt <= end;
        });
    }

    if (currentMode === "week") {
        const range = getWeekRange(weekPicker?.value);
        if (!range) return [];

        return allWalks.filter(walk => {
            const startedAt = new Date(walk.started_at);
            return startedAt >= range.start && startedAt <= range.end;
        });
    }

    const range = getMonthRange(monthPicker?.value);
    if (!range) return [];

    return allWalks.filter(walk => {
        const startedAt = new Date(walk.started_at);
        return startedAt >= range.start && startedAt <= range.end;
    });
}

function updateStats(walks) {
    const totalWalks = walks.length;
    const totalKm = walks.reduce((sum, walk) => sum + Number(walk.distance_km || 0), 0);
    const totalSeconds = walks.reduce((sum, walk) => sum + Number(walk.duration_seconds || 0), 0);

    if (statWalksCount) {
        statWalksCount.textContent = totalWalks === 1 ? "1 paseo" : `${totalWalks} paseos`;
    }
    if (statWalksLabel) {
        statWalksLabel.textContent = "Paseos realizados en el periodo seleccionado";
    }
    if (statKm) {
        statKm.textContent = formatKm(totalKm);
    }
    if (statKmLabel) {
        statKmLabel.textContent = "Kilómetros recorridos en el periodo seleccionado";
    }
    if (statTime) {
        statTime.textContent = formatDuration(totalSeconds);
    }
    if (statTimeLabel) {
        statTimeLabel.textContent = "Tiempo total fuera en el periodo seleccionado";
    }
}

function renderDayTable(walks) {
    if (!dayDetailsTable || !periodDetailsTable || !dayDetailsBody) return;

    dayDetailsTable.classList.remove("hidden");
    periodDetailsTable.classList.add("hidden");

    if (!walks.length) {
        dayDetailsBody.innerHTML = `
            <tr>
                <td colspan="3" class="empty-state">No hay paseos registrados para este día.</td>
            </tr>
        `;
        return;
    }

    dayDetailsBody.innerHTML = walks.map(walk => {
        const profile = profilesMap[walk.profile_id] || {};

        return `
            <tr>
                <td>
                    <div class="person-cell">
                        <img src="${escapeHtml(safeImage(profile.avatar_url, DEFAULT_USER_PHOTO))}" alt="${escapeHtml(getFullName(profile))}" onerror="this.src='${DEFAULT_USER_PHOTO}'" />
                        <div class="person-info">
                            <span class="person-name">${escapeHtml(getFullName(profile))}</span>
                            <span class="person-email">${escapeHtml(profile.email || formatDateTime(walk.started_at))}</span>
                        </div>
                    </div>
                </td>
                <td>${escapeHtml(formatDuration(walk.duration_seconds))}</td>
                <td>${escapeHtml(formatKm(walk.distance_km))}</td>
            </tr>
        `;
    }).join("");
}

function renderPeriodTable(walks) {
    if (!dayDetailsTable || !periodDetailsTable || !periodDetailsBody) return;

    dayDetailsTable.classList.add("hidden");
    periodDetailsTable.classList.remove("hidden");

    const grouped = {};

    walks.forEach(walk => {
        const date = new Date(walk.started_at);
        const key = date.toISOString().slice(0, 10);

        if (!grouped[key]) {
            grouped[key] = {
                label: date.toLocaleDateString("es-ES", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric"
                }),
                walks: 0,
                seconds: 0,
                km: 0,
                profiles: {}
            };
        }

        grouped[key].walks += 1;
        grouped[key].seconds += Number(walk.duration_seconds || 0);
        grouped[key].km += Number(walk.distance_km || 0);

        if (walk.profile_id && !grouped[key].profiles[walk.profile_id]) {
            const profile = profilesMap[walk.profile_id] || {};
            grouped[key].profiles[walk.profile_id] = {
                name: getFullName(profile),
                avatar: safeImage(profile.avatar_url, DEFAULT_USER_PHOTO),
                email: profile.email || ""
            };
        }
    });

    const rows = Object.entries(grouped)
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([, value]) => {
            const people = Object.values(value.profiles);
            const peopleMarkup = people.length
                ? people.map(person => `
                    <div class="person-cell">
                        <img src="${escapeHtml(person.avatar)}" alt="${escapeHtml(person.name)}" onerror="this.src='${DEFAULT_USER_PHOTO}'" />
                        <div class="person-info">
                            <span class="person-name">${escapeHtml(person.name)}</span>
                            <span class="person-email">${escapeHtml(person.email || "Sin correo")}</span>
                        </div>
                    </div>
                `).join("")
                : `
                    <div class="person-info">
                        <span class="person-email">Sin perfil asociado</span>
                    </div>
                `;

            return `
                <tr>
                    <td>${escapeHtml(value.label)}</td>
                    <td>${peopleMarkup}</td>
                    <td>${value.walks}</td>
                    <td>${escapeHtml(formatDuration(value.seconds))}</td>
                    <td>${escapeHtml(formatKm(value.km))}</td>
                </tr>
            `;
        })
        .join("");

    if (!rows) {
        periodDetailsBody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-state">No hay actividad registrada en este periodo.</td>
            </tr>
        `;
        return;
    }

    periodDetailsBody.innerHTML = rows;
}

function renderChartForMode(walks) {
    if (currentMode === "day") {
        if (analyticsTitle) analyticsTitle.textContent = "Actividad del día";
        if (analyticsSubtitle) analyticsSubtitle.textContent = "Kilómetros por paseo en la fecha seleccionada";
        if (detailsTableTitle) detailsTableTitle.textContent = "Paseos del día";
        if (detailsTableSubtitle) detailsTableSubtitle.textContent = "Detalle de las personas que pasearon al perro en esta fecha";

        const items = walks
            .slice()
            .sort((a, b) => new Date(a.started_at) - new Date(b.started_at))
            .map(walk => {
                const date = new Date(walk.started_at);
                return {
                    label: date.toLocaleTimeString("es-ES", {
                        hour: "2-digit",
                        minute: "2-digit"
                    }),
                    value: Number(walk.distance_km || 0),
                    displayValue: formatKm(walk.distance_km)
                };
            });

        renderBarChart(items, "Distancia por paseo");
        renderDayTable(walks);
        return;
    }

    if (analyticsTitle) analyticsTitle.textContent = currentMode === "week" ? "Actividad semanal" : "Actividad mensual";
    if (analyticsSubtitle) analyticsSubtitle.textContent = "Kilómetros totales agrupados por día";
    if (detailsTableTitle) detailsTableTitle.textContent = currentMode === "week" ? "Detalle semanal" : "Detalle mensual";
    if (detailsTableSubtitle) detailsTableSubtitle.textContent = "Resumen diario de paseos, tiempo y kilómetros";
    if (periodColumnTitle) periodColumnTitle.textContent = "Día";

    const grouped = {};

    walks.forEach(walk => {
        const date = new Date(walk.started_at);
        const key = date.toISOString().slice(0, 10);

        if (!grouped[key]) {
            grouped[key] = {
                label: date.toLocaleDateString("es-ES", {
                    day: "2-digit",
                    month: "2-digit"
                }),
                value: 0
            };
        }

        grouped[key].value += Number(walk.distance_km || 0);
    });

    const items = Object.entries(grouped)
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([, item]) => ({
            label: item.label,
            value: item.value,
            displayValue: formatKm(item.value)
        }));

    renderBarChart(items, "Distancia total por día");
    renderPeriodTable(walks);
}

function renderChartForMode(walks) {
    if (currentMode === "day") {
        if (analyticsTitle) analyticsTitle.textContent = "Actividad del dÃ­a";
        if (analyticsSubtitle) analyticsSubtitle.textContent = "Distancia recorrida por hora entre las 09:00 y las 21:00";
        if (detailsTableTitle) detailsTableTitle.textContent = "Paseos del dÃ­a";
        if (detailsTableSubtitle) detailsTableSubtitle.textContent = "Detalle de las personas que pasearon al perro en esta fecha";

        renderDayTimelineChart(walks);
        renderDayTable(walks);
        return;
    }

    if (analyticsTitle) analyticsTitle.textContent = currentMode === "week" ? "Actividad semanal" : "Actividad mensual";
    if (analyticsSubtitle) analyticsSubtitle.textContent = "KilÃ³metros totales agrupados por dÃ­a";
    if (detailsTableTitle) detailsTableTitle.textContent = currentMode === "week" ? "Detalle semanal" : "Detalle mensual";
    if (detailsTableSubtitle) detailsTableSubtitle.textContent = "Resumen diario de paseos, tiempo y kilÃ³metros";
    if (periodColumnTitle) periodColumnTitle.textContent = "DÃ­a";

    const grouped = {};

    walks.forEach(walk => {
        const date = new Date(walk.started_at);
        const key = date.toISOString().slice(0, 10);

        if (!grouped[key]) {
            grouped[key] = {
                label: date.toLocaleDateString("es-ES", {
                    day: "2-digit",
                    month: "2-digit"
                }),
                value: 0
            };
        }

        grouped[key].value += Number(walk.distance_km || 0);
    });

    const items = Object.entries(grouped)
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([, item]) => ({
            label: item.label,
            value: item.value,
            displayValue: formatKm(item.value)
        }));

    renderBarChart(items, "Distancia total por dÃ­a");
    renderPeriodTable(walks);
}

function refreshAnalytics() {
    if (!currentDog?.is_walkable) {
        hideWalkToolbar();
        hideWalkSections();
        return;
    }

    const filteredWalks = getFilteredWalks();

    if (!filteredWalks.length) {
        hideWalkSections();
        showNoWalksLabel();
        return;
    }

    hideNoWalksLabel();
    showWalkSections();
    updateStats(filteredWalks);
    renderChartForMode(filteredWalks);
}

function renderChartForMode(walks) {
    if (currentMode === "day") {
        if (analyticsTitle) analyticsTitle.textContent = "Actividad del dia";
        if (analyticsSubtitle) analyticsSubtitle.textContent = "Distancia recorrida por hora entre las 09:00 y las 21:00";
        if (detailsTableTitle) detailsTableTitle.textContent = "Paseos del dia";
        if (detailsTableSubtitle) detailsTableSubtitle.textContent = "Detalle de las personas que pasearon al perro en esta fecha";

        renderDayTimelineChart(walks);
        renderDayTable(walks);
        return;
    }

    if (currentMode === "week") {
        if (analyticsTitle) analyticsTitle.textContent = "Actividad semanal";
        if (analyticsSubtitle) analyticsSubtitle.textContent = "Distancia total agrupada de lunes a domingo";
        if (detailsTableTitle) detailsTableTitle.textContent = "Detalle semanal";
        if (detailsTableSubtitle) detailsTableSubtitle.textContent = "Resumen diario de paseos, tiempo y kilometros";
        if (periodColumnTitle) periodColumnTitle.textContent = "Dia";

        renderWeekTimelineChart(walks);
        renderPeriodTable(walks);
        return;
    }

    if (analyticsTitle) analyticsTitle.textContent = "Actividad mensual";
    if (analyticsSubtitle) analyticsSubtitle.textContent = "Kilometros totales separados por semanas del mes";
    if (detailsTableTitle) detailsTableTitle.textContent = "Detalle mensual";
    if (detailsTableSubtitle) detailsTableSubtitle.textContent = "Resumen diario de paseos, tiempo y kilometros";
    if (periodColumnTitle) periodColumnTitle.textContent = "Dia";

    const grouped = {};

    walks.forEach(walk => {
        const date = new Date(walk.started_at);
        const key = date.toISOString().slice(0, 10);

        if (!grouped[key]) {
            grouped[key] = {
                label: date.toLocaleDateString("es-ES", {
                    day: "2-digit",
                    month: "2-digit"
                }),
                value: 0
            };
        }

        grouped[key].value += Number(walk.distance_km || 0);
    });

    const items = Object.entries(grouped)
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([, item]) => ({
            label: item.label,
            value: item.value,
            displayValue: formatKm(item.value)
        }));

    renderMonthWeeksChart(walks);
    renderPeriodTable(walks);
}

function setDefaultPickers() {
    const now = new Date();

    if (dayPicker) {
        dayPicker.value = now.toISOString().slice(0, 10);
    }

    if (weekPicker) {
        const temp = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
        temp.setUTCDate(temp.getUTCDate() + 4 - (temp.getUTCDay() || 7));
        const yearStart = new Date(Date.UTC(temp.getUTCFullYear(), 0, 1));
        const weekNo = Math.ceil((((temp - yearStart) / 86400000) + 1) / 7);
        weekPicker.value = `${temp.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
    }

    if (monthPicker) {
        monthPicker.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    }
}

/* -------------------- Eventos -------------------- */

function attachEvents() {
    if (backToDogsBtn) {
        backToDogsBtn.addEventListener("click", function () {
            window.location.href = "dog_management.html";
        });
    }

    if (backToDogsInlineBtn) {
        backToDogsInlineBtn.addEventListener("click", function () {
            window.location.href = "dog_management.html";
        });
    }

    if (modeDayBtn) {
        modeDayBtn.addEventListener("click", function () {
            setActiveMode("day");
            refreshAnalytics();
        });
    }

    if (modeWeekBtn) {
        modeWeekBtn.addEventListener("click", function () {
            setActiveMode("week");
            refreshAnalytics();
        });
    }

    if (modeMonthBtn) {
        modeMonthBtn.addEventListener("click", function () {
            setActiveMode("month");
            refreshAnalytics();
        });
    }

    if (dayPicker) {
        dayPicker.addEventListener("change", refreshAnalytics);
    }

    if (weekPicker) {
        weekPicker.addEventListener("change", refreshAnalytics);
    }

    if (monthPicker) {
        monthPicker.addEventListener("change", refreshAnalytics);
    }

    if (collectFundsBtn) {
        collectFundsBtn.addEventListener("click", function () {
            collectionConfirmed = true;
            persistCollectionConfirmed(true);
            updateDonationCollectUI();
            openCollectInfoModal();
        });
    }

    if (uploadInvoiceBtn) {
        uploadInvoiceBtn.addEventListener("click", async function () {
            const file = invoiceUploader?.getFile?.() || invoiceFileInput?.files?.[0];

            if (!file) {
                showInvoiceFeedback("Selecciona una factura antes de subirla.", "error");
                return;
            }

            try {
                uploadInvoiceBtn.disabled = true;
                uploadInvoiceBtn.textContent = "Subiendo...";

                const uploaded = await uploadInvoiceToStorage(file);
                await saveInvoiceRecord(uploaded);

                updateDonationCollectUI();
                showInvoiceFeedback("Factura subida correctamente. Pendiente de validación.", "success");
            } catch (error) {
                console.error("Error subiendo factura:", error);
                showInvoiceFeedback(error.message || "No se pudo subir la factura.", "error");
            } finally {
                const invoiceStatus = currentInvoice?.status || null;
                uploadInvoiceBtn.disabled = invoiceStatus === "pending" || invoiceStatus === "approved";
                uploadInvoiceBtn.textContent = "Subir factura";
            }
        });
    }

    invoiceUploader?.addEventListener("file-selected", function (event) {
        const file = event.detail?.file;

        if (invoiceFileName && file?.name) {
            invoiceFileName.textContent = file.name;
        }

        if (invoiceFeedback) {
            invoiceFeedback.classList.add("hidden");
            invoiceFeedback.textContent = "";
            invoiceFeedback.classList.remove("success", "error");
        }

        if (uploadInvoiceBtn) {
            uploadInvoiceBtn.disabled = false;
            uploadInvoiceBtn.textContent = "Subir factura";
        }
    });

    if (invoiceFileInput) {
        invoiceFileInput.addEventListener("change", function () {
            const file = this.files?.[0];

            if (!file) {
                if (invoiceFileName) {
                    invoiceFileName.textContent = "Ningún archivo seleccionado";
                }
                return;
            }

            if (invoiceFileName) {
                invoiceFileName.textContent = file.name;
            }

            if (invoiceFeedback) {
                invoiceFeedback.classList.add("hidden");
                invoiceFeedback.textContent = "";
            }
        });
    }

    if (uploadInvoiceBtn) {
        uploadInvoiceBtn.addEventListener("click", async function () {
            return;
            const file = invoiceFileInput?.files?.[0];

            if (!collectionConfirmed) {
                showInvoiceFeedback("Primero debes obtener la recaudación antes de subir la factura.", "error");
                return;
            }

            if (!file) {
                showInvoiceFeedback("Selecciona una factura antes de subirla.", "error");
                return;
            }

            try {
                uploadInvoiceBtn.disabled = true;
                uploadInvoiceBtn.textContent = "Subiendo...";

                await new Promise(resolve => setTimeout(resolve, 900));

                showInvoiceFeedback("Factura subida correctamente.", "success");
            } catch (error) {
                console.error("Error subiendo factura:", error);
                showInvoiceFeedback("No se pudo subir la factura.", "error");
            } finally {
                uploadInvoiceBtn.disabled = false;
                uploadInvoiceBtn.textContent = "Subir factura";
            }
        });
    }

    if (replaceInvoiceBtn) {
        replaceInvoiceBtn.addEventListener("click", function () {
            resetInvoiceSelectionUI();

            if (invoiceFeedback) {
                invoiceFeedback.classList.add("hidden");
                invoiceFeedback.textContent = "";
                invoiceFeedback.classList.remove("success", "error");
            }

            if (uploadInvoiceBtn) {
                uploadInvoiceBtn.disabled = false;
                uploadInvoiceBtn.textContent = "Subir factura";
            }

            invoiceUploader?.openFileDialog?.();
            invoiceFileInput?.click();
        });
    }

    if (collectInfoClose) {
        collectInfoClose.addEventListener("click", closeCollectInfoModal);
    }

    if (collectInfoModal) {
        collectInfoModal.addEventListener("click", function (event) {
            if (event.target === collectInfoModal) {
                closeCollectInfoModal();
            }
        });
    }
}

/* -------------------- Init -------------------- */

async function loadDogDetailPage() {
    try {
        if (!dogId) {
            alert("No se ha indicado ningún perro.");
            window.location.href = "dog_management.html";
            return;
        }

        hydrateTopBarFromCache("Detalle del perro");

        currentShelter = await getCurrentShelter();
        if (!currentShelter) return;

        renderTopbar(currentShelter);

        currentDog = await getDogById(dogId, currentShelter.id);
        restoreCollectionConfirmed();
        await getLatestInvoiceForDog();
        renderDogInfo(currentDog, currentShelter);

        let walkProfileIds = [];

        if (currentDog.is_walkable) {
            allWalks = await getWalksByDogId(dogId);
            walkProfileIds = [...new Set(allWalks.map(walk => walk.profile_id).filter(Boolean))];

            setDefaultPickers();
            setActiveMode("day");
            refreshAnalytics();
        } else {
            hideWalkToolbar();
            hideWalkSections();
            allWalks = [];
        }

        if (currentDog.is_disabled) {
            allPointDonations = await getPointDonationsByDogId(dogId);
            allCardDonations = await getCardDonationsByDogId(dogId);
        } else {
            allPointDonations = [];
            allCardDonations = [];
        }

        const donationProfileIds = [
            ...new Set([
                ...allPointDonations.map(item => item.profile_id),
                ...allCardDonations.map(item => item.profile_id)
            ].filter(Boolean))
        ];

        const allProfileIds = [...new Set([...walkProfileIds, ...donationProfileIds])];
        profilesMap = await getProfilesByIds(allProfileIds);
        donationProfilesMap = profilesMap;

        refreshDonations();
        hideDetailPageLoader();

    } catch (error) {
        console.error("Error cargando el detalle del perro:", error);
        alert(error.message || "No se pudo cargar el detalle del perro.");
        window.location.href = "dog_management.html";
    }
}

document.addEventListener("DOMContentLoaded", function () {
    placeNoWalksLabelBelowInfo();
    attachEvents();
    loadDogDetailPage();
});
