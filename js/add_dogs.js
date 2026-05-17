const SUPABASE_URL = "https://nbcxqbooivodgzjtmqgf.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_3UHnHjCDgviDJP2GfsrRHg_SxIlrW_A";

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const addDogForm = document.getElementById("addDogForm");
const dogPhotoInput = document.getElementById("dogPhoto");
const photoPreview = document.getElementById("photoPreview");
const backButton = document.getElementById("backButton");
const backButtonInline = document.getElementById("backButtonInline");
const cancelButton = document.getElementById("cancelButton");

const formError = document.getElementById("formError");
const formSuccess = document.getElementById("formSuccess");
const dogSuccessModal = document.getElementById("dogSuccessModal");
const dogSuccessModalTitle = document.getElementById("dogSuccessModalTitle");
const dogSuccessModalText = document.getElementById("dogSuccessModalText");
const dogSuccessModalConfirm = document.getElementById("dogSuccessModalConfirm");

const topbarTitle  = document.getElementById("topbarTitle");
const submitDogButton = document.getElementById("submitDogButton");

const params = new URLSearchParams(window.location.search);
const dogId = params.get("id");

let editMode = false;
let existingDog = null;
let currentPhotoUrl = null;
let resolveDogSuccessModal = null;
let pendingSuccessRedirect = "";
let dogModalMode = "success";

function calculateAgeFromBirthDate(birthDateValue) {
    if (!birthDateValue) {
        return "";
    }

    const birthDate = new Date(`${birthDateValue}T00:00:00`);
    const today = new Date();

    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }

    return age >= 0 ? String(age) : "";
}

function syncAgeWithBirthDate() {
    const birthDateInput = document.getElementById("birthDate");
    const dogAgeInput = document.getElementById("dogAge");

    if (!birthDateInput || !dogAgeInput) {
        return;
    }

    dogAgeInput.value = calculateAgeFromBirthDate(birthDateInput.value);
}

function getEnglishFieldValues() {
    return {
        breedEn: document.getElementById("dogBreedEn")?.value.trim() || "",
        descriptionEn: document.getElementById("dogDescriptionEn")?.value.trim() || "",
        storyEn: document.getElementById("dogStoryEn")?.value.trim() || "",
        stateDescriptionEn: document.getElementById("stateDescriptionEn")?.value.trim() || ""
    };
}

function validateEnglishFields(needsHelp, englishFields) {
    const englishInfoStarted = Boolean(
        englishFields.breedEn ||
        englishFields.descriptionEn ||
        englishFields.storyEn ||
        englishFields.stateDescriptionEn
    );

    if (!englishInfoStarted) {
        return null;
    }

    if (!englishFields.breedEn || !englishFields.descriptionEn || !englishFields.storyEn) {
        return "Si rellenas informacion en ingles, debes completar raza, descripcion e historia en ingles.";
    }

    if (needsHelp) {
        if (!englishFields.stateDescriptionEn) {
            return "Si el perro es necesitado y rellenas informacion en ingles, debes completar tambien la descripcion de la discapacidad en ingles.";
        }
    } else if (englishFields.stateDescriptionEn) {
        return "No pongas la descripcion de la discapacidad en ingles si el perro no es necesitado.";
    }

    return null;
}

function showError(message) {
    if (formSuccess) {
        formSuccess.style.display = "none";
        formSuccess.textContent = "";
    }

    if (formError) {
        formError.style.display = "none";
        formError.textContent = "";
    }

    if (!dogSuccessModal || !dogSuccessModalText || !dogSuccessModalConfirm) {
        alert(message);
        return Promise.resolve(true);
    }

    dogModalMode = "error";
    if (dogSuccessModalTitle) {
        dogSuccessModalTitle.textContent = "Revisa la información";
    }
    dogSuccessModalText.textContent = message;
    dogSuccessModalConfirm.classList.remove("modal-btn-primary");
    dogSuccessModalConfirm.classList.add("modal-btn-danger");
    dogSuccessModal.classList.add("is-visible");
    dogSuccessModal.setAttribute("aria-hidden", "false");

    return new Promise(resolve => {
        resolveDogSuccessModal = resolve;
    });
}

function closeDogSuccessModal() {
    if (dogSuccessModal) {
        dogSuccessModal.classList.remove("is-visible");
        dogSuccessModal.setAttribute("aria-hidden", "true");
    }

    if (resolveDogSuccessModal) {
        resolveDogSuccessModal(true);
    }

    resolveDogSuccessModal = null;

    if (dogModalMode === "success" && pendingSuccessRedirect) {
        const nextUrl = pendingSuccessRedirect;
        pendingSuccessRedirect = "";
        window.location.href = nextUrl;
    }

    if (dogModalMode !== "success") {
        pendingSuccessRedirect = "";
    }
}

function showSuccess(message) {
    if (formError) {
        formError.style.display = "none";
        formError.textContent = "";
    }

    if (formSuccess) {
        formSuccess.style.display = "none";
        formSuccess.textContent = "";
    }

    if (!dogSuccessModal || !dogSuccessModalText) {
        alert(message);
        if (pendingSuccessRedirect) {
            const nextUrl = pendingSuccessRedirect;
            pendingSuccessRedirect = "";
            window.location.href = nextUrl;
        }
        return Promise.resolve(true);
    }

    dogModalMode = "success";
    if (dogSuccessModalTitle) {
        dogSuccessModalTitle.textContent = "Perro guardado";
    }
    dogSuccessModalText.textContent = message;
    if (dogSuccessModalConfirm) {
        dogSuccessModalConfirm.classList.remove("modal-btn-danger");
        dogSuccessModalConfirm.classList.add("modal-btn-primary");
    }
    dogSuccessModal.classList.add("is-visible");
    dogSuccessModal.setAttribute("aria-hidden", "false");

    return new Promise(resolve => {
        resolveDogSuccessModal = resolve;
    });
}

function clearMessages() {
    if (formError) {
        formError.style.display = "none";
        formError.textContent = "";
    }

    if (formSuccess) {
        formSuccess.style.display = "none";
        formSuccess.textContent = "";
    }
}

function generateFileName(prefix, file) {
    const extension = file.name.split(".").pop();
    return `${prefix}-${Date.now()}-${crypto.randomUUID()}.${extension}`;
}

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

    return shelter;
}

async function loadDogForEdit() {
    if (!dogId) {
        editMode = false;
        updateTopbarForMode();
        return;
    }

    editMode = true;
    updateTopbarForMode();

    const { data: dog, error } = await supabaseClient
        .from("dogs")
        .select("*")
        .eq("id", dogId)
        .single();

    if (error) {
        console.error("Error cargando perro para editar:", error);
        showError("No se pudieron cargar los datos del perro.");
        return;
    }

    existingDog = dog;
    currentPhotoUrl = dog.photo_url || null;

    document.getElementById("dogName").value = dog.name || "";
    document.getElementById("dogBreed").value = dog.breed || "";
    document.getElementById("birthDate").value = dog.birth_date || "";
    document.getElementById("dogAge").value = dog.age_years ?? "";
    document.getElementById("dogDescription").value = dog.description || "";
    document.getElementById("dogStory").value = dog.story || "";
    document.getElementById("dogBreedEn").value = dog.breed_en || "";
    document.getElementById("dogDescriptionEn").value = dog.description_en || "";
    document.getElementById("dogStoryEn").value = dog.story_en || "";

    document.getElementById("isWalkable").checked = !!dog.is_walkable;
    document.getElementById("isActive").checked = !!dog.is_active;
    document.getElementById("needsHelpSwitch").checked = !!dog.is_disabled;
    document.getElementById("stateDescription").value = dog.disability_diagnosis || "";
    document.getElementById("stateDescriptionEn").value = dog.disability_diagnosis_en || "";
    document.getElementById("donationGoal").value = dog.donation_goal_eur ?? "";

    if (dog.sex === "male") {
        document.getElementById("dogSex").value = "Macho";
    } else if (dog.sex === "female") {
        document.getElementById("dogSex").value = "Hembra";
    } else {
        document.getElementById("dogSex").value = "Desconocido";
    }

    if (dog.photo_url && photoPreview) {
        photoPreview.innerHTML = `<img src="${dog.photo_url}" alt="Foto del perro">`;
    }

    syncAgeWithBirthDate();
}

async function uploadDogPhoto(file) {
    if (!file) return null;

    const fileName = generateFileName("dogs", file);

    const { error: uploadError } = await supabaseClient.storage
        .from("dogs")
        .upload(fileName, file, {
            cacheControl: "3600",
            upsert: false
        });

    if (uploadError) {
        throw uploadError;
    }

    const { data: publicData } = supabaseClient.storage
        .from("dogs")
        .getPublicUrl(fileName);

    return publicData.publicUrl;
}

// Preview foto
if (dogPhotoInput && photoPreview) {
    dogPhotoInput.addEventListener("change", function () {
        const file = this.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function (e) {
            photoPreview.innerHTML = `<img src="${e.target.result}" alt="Foto del perro">`;
        };
        reader.readAsDataURL(file);
    });
}

// Cancelar
if (cancelButton) {
    cancelButton.addEventListener("click", function () {
        window.location.href = "dog_management.html";
    });
}

if (backButton) {
    backButton.addEventListener("click", function () {
        window.location.href = "dog_management.html";
    });
}

if (backButtonInline) {
    backButtonInline.addEventListener("click", function () {
        window.location.href = "dog_management.html";
    });
}

if (dogSuccessModalConfirm) {
    dogSuccessModalConfirm.addEventListener("click", closeDogSuccessModal);
}

if (dogSuccessModal) {
    dogSuccessModal.addEventListener("click", function (event) {
        if (event.target === dogSuccessModal) {
            closeDogSuccessModal();
        }
    });
}

const birthDateInput = document.getElementById("birthDate");
if (birthDateInput) {
    birthDateInput.addEventListener("input", syncAgeWithBirthDate);
    birthDateInput.addEventListener("change", syncAgeWithBirthDate);
}

// Submit
if (addDogForm) {
    addDogForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        clearMessages();

        const submitButton = addDogForm.querySelector(".btn-save");

        const name = document.getElementById("dogName").value.trim();
        const sexRaw = document.getElementById("dogSex").value;
        const breed = document.getElementById("dogBreed").value.trim();
        const birthDate = document.getElementById("birthDate").value || null;
        const ageRaw = document.getElementById("dogAge").value.trim();
        const description = document.getElementById("dogDescription").value.trim();
        const story = document.getElementById("dogStory").value.trim();
        const isWalkable = document.getElementById("isWalkable").checked;
        const isActive = document.getElementById("isActive").checked;

        const needsHelp = document.getElementById("needsHelpSwitch").checked;
        const stateDescription = document.getElementById("stateDescription").value.trim();
        const donationGoalRaw = document.getElementById("donationGoal").value.trim();
        const englishFields = getEnglishFieldValues();

        const photoFile = dogPhotoInput ? dogPhotoInput.files[0] : null;

        if (!name) {
            showError("Debes indicar el nombre del perro.");
            return;
        }

        let sex = "unknown";
        if (sexRaw === "Macho") sex = "male";
        if (sexRaw === "Hembra") sex = "female";
        if (sexRaw === "Desconocido") sex = "unknown";

        const ageYears = ageRaw ? Number(ageRaw) : null;
        const donationGoal = donationGoalRaw ? Number(donationGoalRaw) : null;

        if (ageYears !== null && Number.isNaN(ageYears)) {
            showError("La edad debe ser un número válido.");
            return;
        }

        if (donationGoal !== null && Number.isNaN(donationGoal)) {
            showError("La meta de donación debe ser un número válido.");
            return;
        }

        if (needsHelp) {
            if (!stateDescription) {
                showError("Si el perro es necesitado, debes indicar la descripción del estado.");
                return;
            }

            if (donationGoal === null) {
                showError("Si el perro es necesitado, debes indicar el dinero que necesita.");
                return;
            }
        } else {
            if (stateDescription) {
                showError("No pongas descripción del estado si el perro no es necesitado.");
                return;
            }

            if (donationGoal !== null) {
                showError("No pongas meta de donación si el perro no es necesitado.");
                return;
            }
        }

        const englishValidationError = validateEnglishFields(needsHelp, englishFields);
        if (englishValidationError) {
            showError(englishValidationError);
            return;
        }

        try {
            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Guardando...";
            }

            const shelter = await getCurrentShelter();
            if (!shelter) return;

            let photoUrl = currentPhotoUrl;

            if (photoFile) {
                photoUrl = await uploadDogPhoto(photoFile);
            }

            const payload = {
                shelter_id: shelter.id,
                name: name,
                description: description || null,
                description_en: englishFields.descriptionEn || null,
                breed: breed || null,
                breed_en: englishFields.breedEn || null,
                age_years: ageYears,
                birth_date: birthDate,
                is_disabled: needsHelp,
                disability_diagnosis: needsHelp ? stateDescription : null,
                disability_diagnosis_en: needsHelp ? (englishFields.stateDescriptionEn || null) : null,
                donation_goal_eur: needsHelp ? donationGoal : null,
                photo_url: photoUrl,
                is_active: isActive,
                sex: sex,
                story: story || null,
                story_en: englishFields.storyEn || null,
                is_walkable: isWalkable
            };

            let dbError = null;

            if (editMode && dogId) {
                const { error } = await supabaseClient
                    .from("dogs")
                    .update(payload)
                    .eq("id", dogId);

                dbError = error;
            } else {
                const { error } = await supabaseClient
                    .from("dogs")
                    .insert([
                        {
                            ...payload,
                            donation_raised_eur: 0,
                            total_km: 0
                        }
                    ]);

                dbError = error;
            }

            if (dbError) {
                throw dbError;
            }

            showSuccess(editMode ? "Perro modificado correctamente." : "Perro añadido correctamente.");

            pendingSuccessRedirect = "dog_management.html";
            
        } catch (error) {
            console.error("Error añadiendo perro:", error);
            showError(error.message || "No se pudo añadir el perro.");
        } finally {
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = editMode ? "Modificar perro" : "Añadir perro";
            }
        }
    });
}

function updateTopbarForMode() {
    if (topbarTitle) {
        topbarTitle.textContent = editMode ? "Modificar perro" : "Añadir perro";
    }

    if (submitDogButton) {
        submitDogButton.textContent = editMode ? "Modificar perro" : "Añadir perro";
    }
}
