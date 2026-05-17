const SUPABASE_URL = "https://nbcxqbooivodgzjtmqgf.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_3UHnHjCDgviDJP2GfsrRHg_SxIlrW_A";

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const shelterNameHeader = document.getElementById("shelterNameHeader");
const shelterEmailHeader = document.getElementById("shelterEmailHeader");
const topbarShelterPhoto = document.getElementById("topbarShelterPhoto");

const dogsCount = document.getElementById("dogsCount");
const walkableCount = document.getElementById("walkableCount");
const disabledCount = document.getElementById("disabledCount");
const raisedMoney = document.getElementById("raisedMoney");

const dogsTableBody = document.getElementById("dogsTableBody");
const emptyDogsMessage = document.getElementById("emptyDogsMessage");

const stableDogsTableBody = document.getElementById("stableDogsTableBody");
const neededDogsTableBody = document.getElementById("neededDogsTableBody");
const dogsPageLoader = document.getElementById("dogsPageLoader");
const dogsPageContent = document.getElementById("dogsPageContent");

const emptyStableDogsMessage = document.getElementById("emptyStableDogsMessage");
const emptyNeededDogsMessage = document.getElementById("emptyNeededDogsMessage");
const dogSearchInput = document.getElementById("dogSearchInput");
const dogStateFilter = document.getElementById("dogStateFilter");
const dogSexFilter = document.getElementById("dogSexFilter");
const btnEstables = document.getElementById("btnEstables");
const btnNecesitados = document.getElementById("btnNecesitados");
const tablaEstables = document.getElementById("tablaEstables");
const tablaNecesitados = document.getElementById("tablaNecesitados");

const deleteDogModal = document.getElementById("deleteDogModal");
const deleteDogMessage = document.getElementById("deleteDogMessage");
const cancelDeleteDog = document.getElementById("cancelDeleteDog");
const confirmDeleteDog = document.getElementById("confirmDeleteDog");

let dogIdToDelete = null;
let dogNameToDelete = "";
let allShelterDogs = [];
let currentDogsTab = "stable";

function showDogsPageLoader() {
    if (dogsPageContent) {
        dogsPageContent.classList.remove("is-ready");
    }

    if (dogsPageLoader) {
        dogsPageLoader.classList.remove("hidden");
        dogsPageLoader.style.display = "flex";
    }
}

function showDogsPageContent() {
    if (dogsPageContent) {
        dogsPageContent.classList.add("is-ready");
    }

    if (dogsPageLoader) {
        dogsPageLoader.classList.add("hidden");

        window.setTimeout(() => {
            dogsPageLoader.style.display = "none";
        }, 200);
    }
}

function formatMoney(value) {
    return `${Number(value || 0).toFixed(2)}€`;
}

function formatDate(dateString) {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("es-ES");
}

function translateSex(sex) {
    if (sex === "male") return "Macho";
    if (sex === "female") return "Hembra";
    return "Desconocido";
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

function hasActiveDogFilters() {
    return Boolean(
        dogSearchInput?.value.trim() ||
        (dogStateFilter?.value && dogStateFilter.value !== "all") ||
        (dogSexFilter?.value && dogSexFilter.value !== "all")
    );
}

function getFilteredDogs(dogs) {
    const searchTerm = dogSearchInput?.value.trim().toLowerCase() || "";
    const stateValue = dogStateFilter?.value || "all";
    const sexValue = dogSexFilter?.value || "all";

    return (dogs || []).filter(dog => {
        const matchesName = !searchTerm || (dog.name || "").toLowerCase().includes(searchTerm);
        const matchesState =
            stateValue === "all" ||
            (stateValue === "walkable" && dog.is_walkable) ||
            (stateValue === "not_walkable" && !dog.is_walkable);
        const matchesSex = sexValue === "all" || dog.sex === sexValue;

        return matchesName && matchesState && matchesSex;
    });
}

function renderDogs(dogs) {
    if (!dogsTableBody) {
        console.warn("No existe el elemento con id='dogsTableBody'");
        return;
    }

    dogsTableBody.innerHTML = "";

    if (!dogs || dogs.length === 0) {
        if (emptyDogsMessage) {
            emptyDogsMessage.style.display = "block";
            emptyDogsMessage.textContent = "No hay perros registrados todavía.";
        }
        return;
    }

    if (emptyDogsMessage) {
        emptyDogsMessage.style.display = "none";
    }

    dogs.forEach(dog => {
        const row = document.createElement("tr");
        row.classList.add("clickable-row");
        row.dataset.dogId = dog.id;

        row.innerHTML = `
            <td><b>${dog.name ?? "-"}</b></td>
            <td>${dog.breed ?? "-"}</td>
            <td>${dog.total_km ?? 0} km</td>
            <td>${dog.is_active ? "Activo" : "No visible"}</td>
        `;

        dogsTableBody.appendChild(row);
    });
}

function renderStableDogs(dogs) {
    if (!stableDogsTableBody) {
        console.warn("No existe el elemento con id='stableDogsTableBody'");
        return;
    }

    stableDogsTableBody.innerHTML = "";

    const stableDogs = dogs || [];

    if (stableDogs.length === 0) {
        if (emptyStableDogsMessage) {
            emptyStableDogsMessage.style.display = "block";
            emptyStableDogsMessage.textContent = hasActiveDogFilters()
                ? "No hay perros con ese filtro."
                : "No hay perros estables.";
        }
        return;
    }

    if (emptyStableDogsMessage) {
        emptyStableDogsMessage.style.display = "none";
    }

    stableDogs.forEach(dog => {
        const row = document.createElement("tr");
        row.classList.add("clickable-row");
        row.dataset.dogId = dog.id;

        row.innerHTML = `
            <td>
                <div class="dog-cell">
                    <img src="${dog.photo_url || 'https://via.placeholder.com/42x42?text=🐾'}" alt="${dog.name ?? 'Perro'}">
                </div>
            </td>
            <td>
                <span class="dog-link dog-name-link" data-id="${dog.id}">
                    <strong>${dog.name ?? "-"}</strong>
                </span>
            </td>
            <td>${dog.breed ?? "-"}</td>
            <td>${translateSex(dog.sex)}</td>
            <td>${formatDate(dog.birth_date)}</td>
            <td>${calculateAge(dog.age_years, dog.birth_date)}</td>
            <td class="story-text">${dog.description || "-"}</td>
            <td class="story-text">${dog.story || "-"}</td>
            <td class="status-cell">
                <span class="badge ${dog.is_walkable ? 'badge-stable' : 'badge-needs'}">
                    ${dog.is_walkable ? "Paseable" : "No paseable"}
                </span>
            </td>
            <td>${dog.last_walk_date ? formatDate(dog.last_walk_date) : "No paseado"}</td>
            <td>
                <div class="actions">
                    <button class="action-btn edit-btn" data-id="${dog.id}">
                        <i class="fas fa-pen"></i>
                    </button>
                    <button class="action-btn delete-btn" data-id="${dog.id}" data-name="${dog.name ?? 'este perro'}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;

        stableDogsTableBody.appendChild(row);
    });
}

function renderNeededDogs(dogs) {
    if (!neededDogsTableBody) {
        console.warn("No existe el elemento con id='neededDogsTableBody'");
        return;
    }

    neededDogsTableBody.innerHTML = "";

    const neededDogs = dogs || [];

    if (neededDogs.length === 0) {
        if (emptyNeededDogsMessage) {
            emptyNeededDogsMessage.style.display = "block";
            emptyNeededDogsMessage.textContent = hasActiveDogFilters()
                ? "No hay perros con ese filtro."
                : "No hay perros necesitados.";
        }
        return;
    }

    if (emptyNeededDogsMessage) {
        emptyNeededDogsMessage.style.display = "none";
    }

    neededDogs.forEach(dog => {
        const row = document.createElement("tr");
        row.classList.add("clickable-row");
        row.dataset.dogId = dog.id;

        row.innerHTML = `
            <td>
                <div class="dog-cell">
                    <img src="${dog.photo_url || 'https://via.placeholder.com/42x42?text=🐾'}" alt="${dog.name ?? 'Perro'}">
                </div>
            </td>
            <td><strong>${dog.name ?? "-"}</strong></td>
            <td>${dog.breed ?? "-"}</td>
            <td>${translateSex(dog.sex)}</td>
            <td>${formatDate(dog.birth_date)}</td>
            <td>${calculateAge(dog.age_years, dog.birth_date)}</td>
            <td class="story-text">${dog.story || dog.description || "-"}</td>
            <td class="status-cell">
                <span class="badge ${dog.is_walkable ? 'badge-stable' : 'badge-needs'}">
                    ${dog.is_walkable ? "Paseable" : "No paseable"}
                </span>
            </td>
            <td class="story-text">${dog.disability_diagnosis || "-"}</td>
            <td class="money-needed">${formatMoney(dog.donation_goal_eur || 0)}</td>
            <td class="money-raised">${formatMoney(dog.donation_raised_eur || 0)}</td>
            <td>${dog.last_walk_date ? formatDate(dog.last_walk_date) : "No paseado"}</td>
            <td>
                <div class="actions">
                    <button class="action-btn edit-btn" data-id="${dog.id}">
                        <i class="fas fa-pen"></i>
                    </button>
                    <button class="action-btn delete-btn" data-id="${dog.id}" data-name="${dog.name ?? 'este perro'}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;

        neededDogsTableBody.appendChild(row);
    });
}

function renderFilteredDogs() {
    const filteredDogs = getFilteredDogs(allShelterDogs);
    const stableDogs = filteredDogs.filter(dog => !dog.is_disabled);
    const neededDogs = filteredDogs.filter(dog => dog.is_disabled);

    renderStableDogs(stableDogs);
    renderNeededDogs(neededDogs);
    attachDogActions();
}

function switchDogsTab(tab) {
    currentDogsTab = tab;

    if (btnEstables) btnEstables.classList.toggle("active", tab === "stable");
    if (btnNecesitados) btnNecesitados.classList.toggle("active", tab === "needed");
    if (tablaEstables) tablaEstables.classList.toggle("hidden-table", tab !== "stable");
    if (tablaNecesitados) tablaNecesitados.classList.toggle("hidden-table", tab !== "needed");
}

async function loadLastWalkDatesByDog(shelterId, dogIds) {
    if (!shelterId || !dogIds?.length) {
        return {};
    }

    const { data: walks, error } = await supabaseClient
        .from("walks")
        .select("dog_id, started_at, created_at, status")
        .eq("shelter_id", shelterId)
        .in("dog_id", dogIds)
        .order("started_at", { ascending: false });

    if (error) {
        throw error;
    }

    const lastWalkDatesByDog = {};

    (walks || []).forEach(walk => {
        if (!walk?.dog_id || lastWalkDatesByDog[walk.dog_id]) {
            return;
        }

        if (walk.status && walk.status !== "finished") {
            return;
        }

        lastWalkDatesByDog[walk.dog_id] = walk.started_at || walk.created_at || null;
    });

    return lastWalkDatesByDog;
}

async function loadShelterDogs() {
    try {
        showDogsPageLoader();

        if (typeof hydrateTopBarFromCache === "function") {
            hydrateTopBarFromCache("Gestión de Perros");
        }

        console.log("shelterNameHeader:", shelterNameHeader);
        console.log("shelterEmailHeader:", shelterEmailHeader);
        console.log("dogsCount:", dogsCount);
        console.log("walkableCount:", walkableCount);
        console.log("disabledCount:", disabledCount);
        console.log("raisedMoney:", raisedMoney);
        console.log("dogsTableBody:", dogsTableBody);
        console.log("emptyDogsMessage:", emptyDogsMessage);
        console.log("stableDogsTableBody:", stableDogsTableBody);
        console.log("neededDogsTableBody:", neededDogsTableBody);
        console.log("emptyStableDogsMessage:", emptyStableDogsMessage);
        console.log("emptyNeededDogsMessage:", emptyNeededDogsMessage);

        const { data: authData, error: authError } = await supabaseClient.auth.getUser();

        if (authError) {
            throw authError;
        }

        const user = authData.user;

        if (!user) {
            window.location.href = "index.html";
            return;
        }

        const { data: shelter, error: shelterError } = await supabaseClient
            .from("shelters")
            .select("*")
            .eq("auth_user_id", user.id)
            .single();

        if (shelterError) {
            throw shelterError;
        }

        if (shelterNameHeader) {
            shelterNameHeader.textContent = shelter.name || "Refugio";
        }

        if (shelterEmailHeader) {
            shelterEmailHeader.textContent = shelter.contact_email || user.email || "";
        }

        if (topbarShelterPhoto) {
            if (typeof setTopBarPhotoState === "function") {
                const shelterPhoto = shelter.photo_url || "";

                if (!shelterPhoto) {
                    topbarShelterPhoto.src = TOPBAR_EMPTY_PHOTO;
                    setTopBarPhotoState(topbarShelterPhoto, "empty", "Sin foto");
                } else {
                    setTopBarPhotoState(topbarShelterPhoto, "loading", "Cargando");
                    topbarShelterPhoto.onload = function () {
                        setTopBarPhotoState(this, "loaded");
                    };
                    topbarShelterPhoto.onerror = function () {
                        this.src = TOPBAR_EMPTY_PHOTO;
                        setTopBarPhotoState(this, "empty", "Sin foto");
                    };
                    topbarShelterPhoto.src = shelterPhoto;
                }
            } else {
                topbarShelterPhoto.src = shelter.photo_url || "assets/images/default-shelter.png";
                topbarShelterPhoto.onerror = function () {
                    this.src = "assets/images/default-shelter.png";
                };
            }
        }

        if (typeof setCachedTopBar === "function") {
            setCachedTopBar({
                name: shelter.name || "Refugio",
                email: shelter.contact_email || user.email || "",
                photo: shelter.photo_url || "assets/images/default-shelter.png"
            });
        }

        const { data: dogs, error: dogsError } = await supabaseClient
            .from("dogs")
            .select("*")
            .eq("shelter_id", shelter.id)
            .order("created_at", { ascending: false });

        if (dogsError) {
            throw dogsError;
        }

        console.log("Perros cargados:", dogs);

        const dogIds = (dogs || []).map(dog => dog.id).filter(Boolean);
        const lastWalkDatesByDog = await loadLastWalkDatesByDog(shelter.id, dogIds);
        const dogsWithLastWalk = (dogs || []).map(dog => ({
            ...dog,
            last_walk_date: lastWalkDatesByDog[dog.id] || dog.last_walk_date || null
        }));

        if (dogsCount) {
            dogsCount.textContent = dogsWithLastWalk.length;
        }

        const walkableDogs = dogsWithLastWalk.filter(dog => dog.is_walkable).length;
        if (walkableCount) {
            walkableCount.textContent = walkableDogs;
        }

        const disabledDogs = dogsWithLastWalk.filter(dog => dog.is_disabled).length;
        if (disabledCount) {
            disabledCount.textContent = disabledDogs;
        }

        const totalRaised = dogsWithLastWalk.reduce((sum, dog) => {
            return sum + Number(dog.donation_raised_eur || 0);
        }, 0);

        if (raisedMoney) {
            raisedMoney.textContent = formatMoney(totalRaised);
        }

        allShelterDogs = dogsWithLastWalk;

        renderDogs(dogsWithLastWalk);
        renderFilteredDogs();
        switchDogsTab(currentDogsTab);

    } catch (error) {
        console.error("Error cargando perros del refugio:", error);

        if (emptyDogsMessage) {
            emptyDogsMessage.style.display = "block";
            emptyDogsMessage.textContent = "No se pudieron cargar los perros de este refugio.";
        }
    } finally {
        showDogsPageContent();
    }
}

function attachDogActions() {
    document.querySelectorAll(".edit-btn").forEach(button => {
        button.addEventListener("click", function () {
            const dogId = this.dataset.id;
            if (!dogId) return;

            window.location.href = `add_dog_form.html?id=${dogId}`;
        });
    });

    document.querySelectorAll(".delete-btn").forEach(button => {
        button.addEventListener("click", function () {
            const dogId = this.dataset.id;
            const dogName = this.dataset.name || "este perro";

            if (!dogId) return;

            openDeleteDogModal(dogId, dogName);
        });
    });

    document.querySelectorAll(".dog-link").forEach(element => {
        element.addEventListener("click", function () {
            const dogId = this.dataset.id;
            if (!dogId) return;

            window.location.href = `dog_normal_detail.html?id=${dogId}`;
        });
    });

    document.querySelectorAll("tr.clickable-row").forEach(row => {
        row.addEventListener("click", function (event) {
            if (event.target.closest(".actions") || event.target.closest("button")) {
                return;
            }

            const dogId = this.dataset.dogId;
            if (!dogId) return;

            window.location.href = `dog_normal_detail.html?id=${dogId}`;
        });
    });
}

function openDeleteDogModal(dogId, dogName) {
    dogIdToDelete = dogId;
    dogNameToDelete = dogName || "este perro";

    if (deleteDogMessage) {
        deleteDogMessage.textContent = `¿Seguro que quieres eliminar a ${dogNameToDelete}? Esta acción no se puede deshacer.`;
    }

    if (deleteDogModal) {
        deleteDogModal.style.display = "flex";
    }
}

function closeDeleteDogModal() {
    dogIdToDelete = null;
    dogNameToDelete = "";

    if (deleteDogModal) {
        deleteDogModal.style.display = "none";
    }
}

async function deleteDogById(dogId) {
    const { error } = await supabaseClient
        .from("dogs")
        .delete()
        .eq("id", dogId);

    if (error) {
        throw error;
    }
}

if (cancelDeleteDog) {
    cancelDeleteDog.addEventListener("click", closeDeleteDogModal);
}

if (deleteDogModal) {
    deleteDogModal.addEventListener("click", function (event) {
        if (event.target === deleteDogModal) {
            closeDeleteDogModal();
        }
    });
}

if (confirmDeleteDog) {
    confirmDeleteDog.addEventListener("click", async function () {
        if (!dogIdToDelete) return;

        try {
            confirmDeleteDog.disabled = true;
            confirmDeleteDog.textContent = "Eliminando...";

            await deleteDogById(dogIdToDelete);
            closeDeleteDogModal();
            await loadShelterDogs();

        } catch (error) {
            console.error("Error eliminando perro:", error);
            alert(error.message || "No se pudo eliminar el perro.");
        } finally {
            confirmDeleteDog.disabled = false;
            confirmDeleteDog.textContent = "Eliminar";
        }
    });
}

if (btnEstables) {
    btnEstables.addEventListener("click", function () {
        switchDogsTab("stable");
    });
}

if (btnNecesitados) {
    btnNecesitados.addEventListener("click", function () {
        switchDogsTab("needed");
    });
}

if (dogSearchInput) {
    dogSearchInput.addEventListener("input", renderFilteredDogs);
}

if (dogStateFilter) {
    dogStateFilter.addEventListener("change", renderFilteredDogs);
}

if (dogSexFilter) {
    dogSexFilter.addEventListener("change", renderFilteredDogs);
}

document.addEventListener("DOMContentLoaded", loadShelterDogs);

