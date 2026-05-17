const SUPABASE_URL = "https://nbcxqbooivodgzjtmqgf.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_3UHnHjCDgviDJP2GfsrRHg_SxIlrW_A";

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// -----------------------------
// MAPA
// -----------------------------
const map = L.map("map").setView([37.9922, -1.1307], 13);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);

let marker = null;

map.on("click", async function (e) {
    const lat = e.latlng.lat;
    const lng = e.latlng.lng;

    if (marker) {
        map.removeLayer(marker);
    }

    marker = L.marker([lat, lng]).addTo(map);

    document.getElementById("latitude").value = lat;
    document.getElementById("longitude").value = lng;

    try {
        const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&addressdetails=1`
        );

        const data = await response.json();
        const address = data.address || {};

        const streetParts = [address.road, address.house_number].filter(Boolean);
        const street = streetParts.join(" ");
        const city =
            address.city ||
            address.town ||
            address.village ||
            address.municipality ||
            "";

        document.getElementById("street").value = street;
        document.getElementById("postcode").value = address.postcode || "";
        document.getElementById("city").value = city;
        document.getElementById("country").value = address.country || "";
        document.getElementById("formatted_address").value = data.display_name || "";
        document.getElementById("place_id").value = data.place_id ? String(data.place_id) : "";

    } catch (error) {
        console.error("Error al obtener la dirección:", error);
    }
});

// -----------------------------
// MENSAJES
// -----------------------------
const registerButton = document.getElementById("submitButton");
const messageBox = document.createElement("div");
messageBox.style.cssText = `
    font-size: .85rem;
    min-height: 1.4em;
`;
registerButton.insertAdjacentElement("beforebegin", messageBox);

function showError(message) {
    messageBox.style.color      = "#dc2626";
    messageBox.style.background = "#fee2e2";
    messageBox.style.padding    = ".5rem .85rem";
    messageBox.style.borderRadius = "8px";
    messageBox.textContent      = message;
}

function showSuccess(message) {
    messageBox.style.color      = "#15803d";
    messageBox.style.background = "#dcfce7";
    messageBox.style.padding    = ".5rem .85rem";
    messageBox.style.borderRadius = "8px";
    messageBox.textContent      = message;
}

function clearMessages() {
    messageBox.textContent  = "";
    messageBox.style.padding    = "0";
    messageBox.style.background = "transparent";
}

// -----------------------------
// HELPERS
// -----------------------------
function generateFileName(prefix, file) {
    const extension = file.name.split(".").pop();
    return `${prefix}-${Date.now()}-${crypto.randomUUID()}.${extension}`;
}

function clearLocationFields() {
    document.getElementById("street").value = "";
    document.getElementById("postcode").value = "";
    document.getElementById("city").value = "";
    document.getElementById("country").value = "";
    document.getElementById("latitude").value = "";
    document.getElementById("longitude").value = "";
    document.getElementById("formatted_address").value = "";
    document.getElementById("place_id").value = "";
}

// -----------------------------
// SUBMIT
// -----------------------------
const submitButton = document.getElementById("submitButton");

submitButton.addEventListener("click", async function () {
    clearMessages();

    const name = document.getElementById("name").value.trim();
    const description = document.getElementById("description").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const contactEmail = document.getElementById("contact_email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    const address = document.getElementById("street").value.trim();
    const postalCode = document.getElementById("postcode").value.trim();
    const city = document.getElementById("city").value.trim();
    const country = document.getElementById("country").value.trim();
    const formattedAddress = document.getElementById("formatted_address").value.trim();
    const latitude = document.getElementById("latitude").value;
    const longitude = document.getElementById("longitude").value;
    const placeId = document.getElementById("place_id").value.trim();

    // Leer archivos desde los web components file-uploader
    const uploaderImg = document.getElementById("uploader-img");
    const uploaderPdf = document.getElementById("uploader-pdf");
    const imageFile = uploaderImg?.getFile?.() ?? null;
    const verificationDocFile = uploaderPdf?.getFile?.() ?? null;

    // Validaciones
    if (!name || !phone || !contactEmail || !password || !confirmPassword) {
        showError("Por favor, completa todos los campos obligatorios.");
        return;
    }

    if (password !== confirmPassword) {
        showError("Las contraseñas no coinciden.");
        return;
    }

    if (!latitude || !longitude) {
        showError("Debes seleccionar la ubicación del refugio en el mapa.");
        return;
    }

    if (!imageFile) {
        showError("Debes subir una imagen del refugio.");
        return;
    }

    if (!verificationDocFile) {
        showError("Debes subir el documento de verificación.");
        return;
    }

    try {
        submitButton.disabled = true;
        submitButton.textContent = "Guardando...";

        // 1. Crear usuario en Auth
        const { data: signUpData, error: signUpError } = await supabaseClient.auth.signUp({
            email: contactEmail,
            password: password
        });

        console.log("signUpData completo:", signUpData);
        console.log("signUpError completo:", signUpError);

        if (signUpError) throw signUpError;

        if (!signUpData?.user?.id) {
            throw new Error("No se pudo obtener el id del usuario autenticado.");
        }

        const authUserId = signUpData.user.id;
        console.log("authUserId correcto:", authUserId);

        // 2. Subir imagen
        const imageFileName = generateFileName("shelter-image", imageFile);

        const { error: imageUploadError } = await supabaseClient.storage
            .from("shelter-images")
            .upload(imageFileName, imageFile, {
                cacheControl: "3600",
                upsert: false
            });

        if (imageUploadError) {
            console.error("Error real al subir imagen:", imageUploadError);
            throw imageUploadError;
        }

        const { data: imagePublicData } = supabaseClient.storage
            .from("shelter-images")
            .getPublicUrl(imageFileName);

        const photoUrl = imagePublicData.publicUrl;

        // 3. Subir documento
        const docFileName = generateFileName("verification-doc", verificationDocFile);

        const { data: docUploadData, error: docUploadError } = await supabaseClient.storage
            .from("shelter-documents")
            .upload(docFileName, verificationDocFile, {
                cacheControl: "3600",
                upsert: false
            });

        console.log("Resultado upload documento:", docUploadData, docUploadError);

        if (docUploadError) {
            console.error("Error real al subir documento:", docUploadError);
            throw docUploadError;
        }

        const { data: docPublicData } = supabaseClient.storage
            .from("shelter-documents")
            .getPublicUrl(docFileName);

        const verificationDocUrl = docPublicData.publicUrl;

        // 4. Guardar en tabla shelters
        const { error: insertError } = await supabaseClient
            .from("shelters")
            .insert([
                {
                    auth_user_id: authUserId,
                    name: name,
                    description: description || null,
                    photo_url: photoUrl,
                    contact_email: contactEmail,
                    phone: phone,
                    address: address || null,
                    formatted_address: formattedAddress || null,
                    country: country || null,
                    city: city || null,
                    postal_code: postalCode || null,
                    latitude: latitude ? Number(latitude) : null,
                    longitude: longitude ? Number(longitude) : null,
                    place_id: placeId || null,
                    verification_doc_url: verificationDocUrl,
                    verification_doc_name: verificationDocFile.name,
                    status: "pending",
                    verified: false
                }
            ]);

        if (insertError) {
            console.error("Error real insert shelters:", insertError);
            throw insertError;
        }

        showSuccess("¡Refugio registrado correctamente! En breve revisaremos tu solicitud.");

        // Limpiar formulario
        document.querySelectorAll("input:not([type=hidden])").forEach(i => i.value = "");
        clearLocationFields();
        uploaderImg?.clear?.();
        uploaderPdf?.clear?.();

        if (marker) {
            map.removeLayer(marker);
            marker = null;
        }

    } catch (error) {
        console.error("Error completo:", error);
        showError(error.message || "Ha ocurrido un error al registrar el refugio.");
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Completar Registro";
    }
});