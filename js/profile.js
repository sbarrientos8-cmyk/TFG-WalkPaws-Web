const SUPABASE_URL = "https://nbcxqbooivodgzjtmqgf.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_3UHnHjCDgviDJP2GfsrRHg_SxIlrW_A";
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const SHELTER_IMAGE_BUCKET = "shelter-images";
const SHELTER_DOCUMENT_BUCKET = "shelter-documents";

const imageInput = document.getElementById("image");
const refugePreview = document.getElementById("refugePreview");
const refugePreviewCenter = document.getElementById("refugePreviewCenter");
const profileImagePlaceholder = document.getElementById("profileImagePlaceholder");
const verificationDocInput = document.getElementById("verificationDoc");
const saveProfileButton = document.getElementById("saveProfileButton");

const profileError = document.getElementById("profileError");
const profileSuccess = document.getElementById("profileSuccess");

const fieldName = document.getElementById("name");
const fieldDescription = document.getElementById("description");
const fieldPhone = document.getElementById("phone");
const fieldContactEmail = document.getElementById("contact_email");
const fieldPassword = document.getElementById("password");
const fieldConfirmPassword = document.getElementById("confirmPassword");
const fieldAccountHolderName = document.getElementById("account_holder_name");
const fieldIban = document.getElementById("iban");

const fieldStreet = document.getElementById("street");
const fieldPostcode = document.getElementById("postcode");
const fieldCity = document.getElementById("city");
const fieldCountry = document.getElementById("country");
const fieldFormattedAddress = document.getElementById("formatted_address");
const fieldLatitude = document.getElementById("latitude");
const fieldLongitude = document.getElementById("longitude");
const fieldPlaceId = document.getElementById("place_id");

let map = null;
let marker = null;

let currentShelter = null;
let currentUser = null;
let newShelterImageFile = null;
let newVerificationFile = null;

function setProfileImageState(state = "loading", label = "Cargando") {
    const wrapper = refugePreviewCenter?.closest(".profile-image-wrapper");
    if (!wrapper) return;

    wrapper.classList.remove("is-loading", "is-loaded", "is-empty");
    wrapper.classList.add(`is-${state}`);

    if (profileImagePlaceholder) {
        profileImagePlaceholder.textContent = label;
    }
}

function updateShelterPreview(photoUrl) {
    if (!photoUrl) {
        if (refugePreviewCenter) {
            refugePreviewCenter.src = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==";
        }
        setProfileImageState("empty", "Sin foto");
        return;
    }

    setProfileImageState("loading", "Cargando");

    if (refugePreview) {
        refugePreview.src = photoUrl;
    }

    if (refugePreviewCenter) {
        refugePreviewCenter.onload = function () {
            setProfileImageState("loaded");
        };
        refugePreviewCenter.onerror = function () {
            this.src = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==";
            setProfileImageState("empty", "Sin foto");
        };
        refugePreviewCenter.src = photoUrl;
    }
}

function showProfileError(message) {
    if (profileError) {
        profileError.style.display = "block";
        profileError.textContent = message;
    }
    if (profileSuccess) {
        profileSuccess.style.display = "none";
        profileSuccess.textContent = "";
    }
}

function showProfileSuccess(message) {
    if (profileSuccess) {
        profileSuccess.style.display = "block";
        profileSuccess.textContent = message;
    }
    if (profileError) {
        profileError.style.display = "none";
        profileError.textContent = "";
    }
}

function clearProfileMessages() {
    if (profileError) {
        profileError.style.display = "none";
        profileError.textContent = "";
    }
    if (profileSuccess) {
        profileSuccess.style.display = "none";
        profileSuccess.textContent = "";
    }
}

function generateFileName(prefix, file) {
    const extension = file.name.split(".").pop();
    return `${prefix}-${Date.now()}-${crypto.randomUUID()}.${extension}`;
}

function normalizeIban(value) {
    return value.replace(/\s+/g, "").toUpperCase();
}

function isValidIban(value) {
    const normalized = normalizeIban(value);

    if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(normalized)) {
        return false;
    }

    const rearranged = normalized.slice(4) + normalized.slice(0, 4);
    let remainder = 0;

    for (const char of rearranged) {
        const expanded = /[A-Z]/.test(char) ? String(char.charCodeAt(0) - 55) : char;

        for (const digit of expanded) {
            remainder = (remainder * 10 + Number(digit)) % 97;
        }
    }

    return remainder === 1;
}

async function getCurrentShelterProfile() {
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

function fillProfileFields(shelter) {
    if (!shelter) return;

    fieldName.value = shelter.name || "";
    fieldDescription.value = shelter.description || "";
    fieldPhone.value = shelter.phone || "";
    fieldContactEmail.value = shelter.contact_email || "";

    fieldStreet.value = shelter.address || "";
    fieldPostcode.value = shelter.postal_code || "";
    fieldCity.value = shelter.city || "";
    fieldCountry.value = shelter.country || "";
    fieldFormattedAddress.value = shelter.formatted_address || "";
    fieldLatitude.value = shelter.latitude ?? "";
    fieldLongitude.value = shelter.longitude ?? "";
    fieldPlaceId.value = shelter.place_id || "";
    fieldAccountHolderName.value = shelter.account_holder_name || "";
    fieldIban.value = shelter.iban || "";

    updateShelterPreview(shelter.photo_url);
}

function initMap() {
    map = L.map("map").setView([40.4168, -3.7038], 6);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors"
    }).addTo(map);

    map.on("click", async function (e) {
        const { lat, lng } = e.latlng;

        setMapMarker(lat, lng);
        fillCoordinates(lat, lng);

        try {
            await reverseGeocode(lat, lng);
        } catch (error) {
            console.error("Error obteniendo dirección:", error);
            fieldFormattedAddress.value = `Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)}`;
        }
    });
}

function setMapMarker(lat, lng) {
    if (marker) {
        marker.setLatLng([lat, lng]);
    } else {
        marker = L.marker([lat, lng]).addTo(map);
    }

    map.setView([lat, lng], 15);
}

function fillCoordinates(lat, lng) {
    fieldLatitude.value = lat;
    fieldLongitude.value = lng;
}

async function reverseGeocode(lat, lng) {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}`;

    const response = await fetch(url, {
        headers: {
            "Accept": "application/json"
        }
    });

    if (!response.ok) {
        throw new Error("No se pudo obtener la dirección.");
    }

    const data = await response.json();
    const address = data.address || {};

    fieldStreet.value =
        address.road ||
        address.pedestrian ||
        address.cycleway ||
        address.footway ||
        "";

    fieldPostcode.value = address.postcode || "";
    fieldCity.value = address.city || address.town || address.village || address.municipality || "";
    fieldCountry.value = address.country || "";
    fieldFormattedAddress.value = data.display_name || "";
    fieldPlaceId.value = data.place_id ? String(data.place_id) : "";
}

async function uploadShelterImage(file) {
    if (!file) return currentShelter?.photo_url || null;

    const fileName = generateFileName("shelter-photo", file);

    const { error } = await supabaseClient.storage
        .from(SHELTER_IMAGE_BUCKET)
        .upload(fileName, file, {
            cacheControl: "3600",
            upsert: false
        });

    if (error) {
        throw error;
    }

    const { data } = supabaseClient.storage
        .from(SHELTER_IMAGE_BUCKET)
        .getPublicUrl(fileName);

    return data.publicUrl;
}

async function uploadVerificationDoc(file) {
    if (!file) {
        return {
            url: currentShelter?.verification_doc_url || null,
            name: currentShelter?.verification_doc_name || null
        };
    }

    const fileName = generateFileName("verification-doc", file);

    const { error } = await supabaseClient.storage
        .from(SHELTER_DOCUMENT_BUCKET)
        .upload(fileName, file, {
            cacheControl: "3600",
            upsert: false
        });

    if (error) {
        throw error;
    }

    const { data } = supabaseClient.storage
        .from(SHELTER_DOCUMENT_BUCKET)
        .getPublicUrl(fileName);

    return {
        url: data.publicUrl,
        name: file.name
    };
}

function validateProfileForm() {
    const name = fieldName.value.trim();
    const description = fieldDescription.value.trim();
    const phone = fieldPhone.value.trim();
    const contactEmail = fieldContactEmail.value.trim();
    const password = fieldPassword.value.trim();
    const confirmPassword = fieldConfirmPassword.value.trim();
    const accountHolderName = fieldAccountHolderName.value.trim();
    const iban = normalizeIban(fieldIban.value.trim());

    if (!name) {
        showProfileError("Debes indicar el nombre del refugio.");
        return false;
    }

    if (!description) {
        showProfileError("Debes indicar una descripción.");
        return false;
    }

    if (!phone) {
        showProfileError("Debes indicar un teléfono.");
        return false;
    }

    if (!contactEmail) {
        showProfileError("Debes indicar un correo electrónico.");
        return false;
    }

    if ((password || confirmPassword) && password !== confirmPassword) {
        showProfileError("Las contraseñas no coinciden.");
        return false;
    }

    if ((password || confirmPassword) && password.length < 6) {
        showProfileError("La nueva contraseña debe tener al menos 6 caracteres.");
        return false;
    }

    if (iban && !accountHolderName) {
        showProfileError("Debes indicar el titular de la cuenta si informas un IBAN.");
        return false;
    }

    if (accountHolderName && !iban) {
        showProfileError("Debes indicar un IBAN si informas el titular de la cuenta.");
        return false;
    }

    if (iban && !isValidIban(iban)) {
        showProfileError("El IBAN indicado no es válido.");
        return false;
    }

    return true;
}

async function saveProfileChanges() {
    clearProfileMessages();

    if (!currentShelter || !currentUser) {
        showProfileError("No se pudo identificar el refugio actual.");
        return;
    }

    if (!validateProfileForm()) {
        return;
    }

    const password = fieldPassword.value.trim();

    try {
        if (saveProfileButton) {
            saveProfileButton.disabled = true;
            saveProfileButton.textContent = "Guardando...";
        }

        const photoUrl = await uploadShelterImage(newShelterImageFile);
        const verificationDoc = await uploadVerificationDoc(newVerificationFile);
        const normalizedIban = normalizeIban(fieldIban.value.trim());

        const payload = {
            name: fieldName.value.trim(),
            description: fieldDescription.value.trim(),
            phone: fieldPhone.value.trim(),
            contact_email: fieldContactEmail.value.trim(),
            address: fieldStreet.value.trim() || null,
            postal_code: fieldPostcode.value.trim() || null,
            city: fieldCity.value.trim() || null,
            country: fieldCountry.value.trim() || null,
            formatted_address: fieldFormattedAddress.value.trim() || null,
            latitude: fieldLatitude.value ? Number(fieldLatitude.value) : null,
            longitude: fieldLongitude.value ? Number(fieldLongitude.value) : null,
            place_id: fieldPlaceId.value.trim() || null,
            photo_url: photoUrl,
            verification_doc_url: verificationDoc.url,
            verification_doc_name: verificationDoc.name,
            account_holder_name: fieldAccountHolderName.value.trim() || null,
            iban: normalizedIban || null
        };

        const { error: updateShelterError } = await supabaseClient
            .from("shelters")
            .update(payload)
            .eq("id", currentShelter.id);

        if (updateShelterError) {
            throw updateShelterError;
        }

        if (fieldContactEmail.value.trim() !== (currentUser.email || "")) {
            const { error: authEmailError } = await supabaseClient.auth.updateUser({
                email: fieldContactEmail.value.trim()
            });

            if (authEmailError) {
                throw authEmailError;
            }
        }

        if (password) {
            const { error: authPasswordError } = await supabaseClient.auth.updateUser({
                password: password
            });

            if (authPasswordError) {
                throw authPasswordError;
            }
        }

        currentShelter = {
            ...currentShelter,
            ...payload
        };

        updateShelterPreview(photoUrl);
        fieldIban.value = normalizedIban;

        fieldPassword.value = "";
        fieldConfirmPassword.value = "";

        await loadShelterTopBar("Mi Perfil");
        showProfileSuccess("Perfil actualizado correctamente.");

    } catch (error) {
        console.error("Error guardando perfil:", error);
        showProfileError(error.message || "No se pudieron guardar los cambios.");
    } finally {
        if (saveProfileButton) {
            saveProfileButton.disabled = false;
            saveProfileButton.textContent = "Guardar cambios";
        }
    }
}

function bindProfileEvents() {
    if (imageInput && (refugePreview || refugePreviewCenter)) {
        imageInput.addEventListener("change", function () {
            const file = this.files[0];
            if (!file) return;

            newShelterImageFile = file;

            const reader = new FileReader();
            reader.onload = function (e) {
                updateShelterPreview(e.target.result);
            };
            reader.readAsDataURL(file);
        });
    }

    if (verificationDocInput) {
        verificationDocInput.addEventListener("change", function () {
            const file = this.files[0];
            if (!file) return;

            newVerificationFile = file;
        });
    }

    if (saveProfileButton) {
        saveProfileButton.addEventListener("click", saveProfileChanges);
    }
}

async function loadProfilePage() {
    try {
        await loadShelterTopBar("Mi Perfil");
        const shelter = await getCurrentShelterProfile();

        fillProfileFields(shelter);
        initMap();

        if (shelter.latitude && shelter.longitude) {
            const lat = Number(shelter.latitude);
            const lng = Number(shelter.longitude);

            if (!Number.isNaN(lat) && !Number.isNaN(lng)) {
                setMapMarker(lat, lng);
            }
        }

        bindProfileEvents();
    } catch (error) {
        console.error("Error cargando perfil:", error);
        showProfileError("No se pudo cargar la información del perfil.");
    }
}

document.addEventListener("DOMContentLoaded", loadProfilePage);
