const SUPABASE_URL = "https://nbcxqbooivodgzjtmqgf.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_3UHnHjCDgviDJP2GfsrRHg_SxIlrW_A";

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const NEWS_IMAGE_BUCKET = "shelter-images";
const EMPTY_IMAGE = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==";

const newsForm = document.getElementById("newsForm");
const newsTitleInput = document.getElementById("newsTitle");
const newsDescriptionInput = document.getElementById("newsDescription");
const newsTitleEnInput = document.getElementById("newsTitleEn");
const newsDescriptionEnInput = document.getElementById("newsDescriptionEn");
const newsImageInput = document.getElementById("newsImage");
const newsPhotoPreview = document.getElementById("newsPhotoPreview");
const newsPhotoImage = document.getElementById("newsPhotoImage");
const submitNewsButton = document.getElementById("submitNewsButton");
const newsTableBody = document.getElementById("newsTableBody");
const emptyNewsMessage = document.getElementById("emptyNewsMessage");
const newsTableLoader = document.getElementById("newsTableLoader");
const newsSortFilter = document.getElementById("newsSortFilter");
const newsModal = document.getElementById("newsModal");
const newsModalTitle = document.getElementById("newsModalTitle");
const newsModalText = document.getElementById("newsModalText");
const newsModalCancel = document.getElementById("newsModalCancel");
const newsModalConfirm = document.getElementById("newsModalConfirm");

let currentShelter = null;
let activeModalResolver = null;
let activeModalRejecter = null;
let currentNewsSort = "recent";

function setNewsTableLoading(isLoading) {
    if (!newsTableLoader) return;
    newsTableLoader.classList.toggle("hidden", !isLoading);
}

function showError(message) {
    return showInfoModal("Error", message);
}

function showSuccess(message) {
    return showInfoModal("Publicación subida", message);
}

function clearMessages() {
    return;
}

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function generateFileName(prefix, file) {
    const extension = (file.name.split(".").pop() || "jpg").toLowerCase();
    return `${prefix}-${Date.now()}-${crypto.randomUUID()}.${extension}`;
}

function validateEnglishNewsFields(titleEn, descriptionEn) {
    const englishStarted = Boolean(titleEn || descriptionEn);

    if (!englishStarted) {
        return null;
    }

    if (!titleEn || !descriptionEn) {
        return "Si rellenas la seccion en ingles, debes completar el titulo y la descripcion en ingles.";
    }

    return null;
}

function formatDate(dateString) {
    if (!dateString) return "-";

    return new Date(dateString).toLocaleDateString("es-ES", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    });
}

function closeModal(result = false) {
    if (newsModal) {
        newsModal.classList.remove("is-visible");
        newsModal.setAttribute("aria-hidden", "true");
    }

    if (activeModalResolver) {
        activeModalResolver(result);
    }

    activeModalResolver = null;
    activeModalRejecter = null;
}

function openModal(options = {}) {
    const {
        title = "Mensaje",
        message = "",
        confirmText = "Aceptar",
        cancelText = "Cancelar",
        showCancel = false,
        danger = false
    } = options;

    if (!newsModal || !newsModalTitle || !newsModalText || !newsModalConfirm || !newsModalCancel) {
        return Promise.resolve(true);
    }

    newsModalTitle.textContent = title;
    newsModalText.textContent = message;
    newsModalCancel.textContent = cancelText;
    newsModalConfirm.textContent = confirmText;
    newsModalCancel.style.display = showCancel ? "inline-flex" : "none";
    newsModalConfirm.classList.toggle("modal-btn-danger", danger);
    newsModalConfirm.classList.toggle("modal-btn-primary", !danger);

    newsModal.classList.add("is-visible");
    newsModal.setAttribute("aria-hidden", "false");

    return new Promise(resolve => {
        activeModalResolver = resolve;
    });
}

function showInfoModal(title, message) {
    return openModal({
        title,
        message,
        confirmText: "Aceptar",
        showCancel: false,
        danger: false
    });
}

function showConfirmModal(title, message) {
    return openModal({
        title,
        message,
        confirmText: "Aceptar",
        cancelText: "Cancelar",
        showCancel: true,
        danger: true
    });
}

function resetImagePreview() {
    if (newsPhotoImage) {
        newsPhotoImage.src = EMPTY_IMAGE;
    }

    if (newsPhotoPreview) {
        newsPhotoPreview.classList.remove("has-image");
    }
}

function setImagePreview(src) {
    if (!src || !newsPhotoImage || !newsPhotoPreview) {
        resetImagePreview();
        return;
    }

    newsPhotoImage.src = src;
    newsPhotoPreview.classList.add("has-image");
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

    currentShelter = shelter;
    return shelter;
}

async function loadTopBarData() {
    if (typeof hydrateTopBarFromCache === "function") {
        hydrateTopBarFromCache("Noticias");
    }

    const shelter = await getCurrentShelter();
    if (!shelter) return null;

    if (typeof setCachedTopBar === "function") {
        setCachedTopBar({
            title: "Noticias",
            name: shelter.name || "Refugio",
            email: shelter.contact_email || "",
            photo: shelter.photo_url || ""
        });
    }

    if (typeof loadTopBar === "function") {
        loadTopBar({
            title: "Noticias",
            name: shelter.name || "Refugio",
            email: shelter.contact_email || "",
            photo: shelter.photo_url || ""
        });
    }

    return shelter;
}

async function uploadNewsImage(file) {
    const fileName = generateFileName("news-image", file);

    const { error: uploadError } = await supabaseClient.storage
        .from(NEWS_IMAGE_BUCKET)
        .upload(fileName, file, {
            cacheControl: "3600",
            upsert: false
        });

    if (uploadError) {
        throw uploadError;
    }

    const { data: publicData } = supabaseClient.storage
        .from(NEWS_IMAGE_BUCKET)
        .getPublicUrl(fileName);

    return publicData.publicUrl;
}

async function loadNews() {
    setNewsTableLoading(true);

    try {
        if (!currentShelter) {
            await getCurrentShelter();
        }

        const ascending = currentNewsSort === "oldest";

        const { data: newsItems, error } = await supabaseClient
            .from("news")
            .select("id, title, description, title_en, description_en, image_url, created_at")
            .eq("shelter_id", currentShelter.id)
            .order("created_at", { ascending });

        if (error) {
            throw error;
        }

        renderNewsTable(newsItems || []);
    } finally {
        setNewsTableLoading(false);
    }
}

async function deleteNewsById(newsId) {
    const { error } = await supabaseClient
        .from("news")
        .delete()
        .eq("id", newsId)
        .eq("shelter_id", currentShelter.id);

    if (error) {
        throw error;
    }
}

function renderNewsTable(items) {
    if (!newsTableBody) return;

    newsTableBody.innerHTML = "";

    if (!items.length) {
        if (emptyNewsMessage) {
            emptyNewsMessage.style.display = "block";
        }
        return;
    }

    if (emptyNewsMessage) {
        emptyNewsMessage.style.display = "none";
    }

    items.forEach(item => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td><strong>${escapeHtml(item.title)}</strong></td>
            <td class="description-cell">${escapeHtml(item.description)}</td>
            <td>
                <img
                    class="table-image"
                    src="${escapeHtml(item.image_url || EMPTY_IMAGE)}"
                    alt="${escapeHtml(item.title)}"
                    onerror="this.src='${EMPTY_IMAGE}'"
                >
            </td>
            <td>${formatDate(item.created_at)}</td>
            <td>
                <button class="delete-news-btn" type="button" data-news-id="${item.id}" aria-label="Eliminar publicación">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;

        newsTableBody.appendChild(row);
    });
}

async function handleDeleteNewsClick(event) {
    const deleteButton = event.target.closest(".delete-news-btn");
    if (!deleteButton) return;

    const newsId = deleteButton.dataset.newsId;
    if (!newsId) return;

    const confirmed = await showConfirmModal(
        "Eliminar publicación",
        "Â¿Seguro que quieres eliminar esta publicación? Esta acción no se puede deshacer."
    );
    if (!confirmed) return;

    try {
        deleteButton.disabled = true;
        await deleteNewsById(newsId);
        await loadNews();
        await showInfoModal("Publicación eliminada", "La publicación se ha eliminado correctamente.");
    } catch (error) {
        console.error("Error eliminando publicación:", error);
        await showError(error.message || "No se pudo eliminar la publicación.");
        deleteButton.disabled = false;
    }
}

async function handleNewsSubmit(event) {
    event.preventDefault();
    clearMessages();

    const title = newsTitleInput?.value.trim() || "";
    const description = newsDescriptionInput?.value.trim() || "";
    const titleEn = newsTitleEnInput?.value.trim() || "";
    const descriptionEn = newsDescriptionEnInput?.value.trim() || "";
    const imageFile = newsImageInput?.files?.[0] || null;

    if (!title) {
        showError("Debes indicar el tí­tulo de la noticia.");
        return;
    }

    if (!description) {
        showError("Debes indicar la descripci??n de la noticia.");
        return;
    }

    const englishValidationError = validateEnglishNewsFields(titleEn, descriptionEn);
    if (englishValidationError) {
        showError(englishValidationError);
        return;
    }

    if (!currentShelter) {
        await getCurrentShelter();
    }

    try {
        if (submitNewsButton) {
            submitNewsButton.disabled = true;
            submitNewsButton.innerHTML = `<i class="fas fa-spinner fa-spin"></i><span>Subiendo...</span>`;
        }

        const imageUrl = imageFile ? await uploadNewsImage(imageFile) : null;

        const { error: insertError } = await supabaseClient
            .from("news")
            .insert([
                {
                    title,
                    description,
                    title_en: titleEn || null,
                    description_en: descriptionEn || null,
                    image_url: imageUrl,
                    author_type: "shelter",
                    shelter_id: currentShelter.id,
                    profile_id: null
                }
            ]);

        if (insertError) {
            throw insertError;
        }

        newsForm.reset();
        resetImagePreview();
        await showSuccess("La publicación se ha subido correctamente.");
        await loadNews();

    } catch (error) {
        console.error("Error guardando noticia:", error);
        await showError(error.message || "No se pudo guardar la noticia.");
    } finally {
        if (submitNewsButton) {
            submitNewsButton.disabled = false;
            submitNewsButton.innerHTML = `<i class="fas fa-paper-plane"></i><span>Subir</span>`;
        }
    }
}

function initImagePreview() {
    resetImagePreview();

    if (!newsImageInput) return;

    newsImageInput.addEventListener("change", function () {
        const file = this.files?.[0];

        if (!file) {
            resetImagePreview();
            return;
        }

        const reader = new FileReader();
        reader.onload = function (loadEvent) {
            setImagePreview(loadEvent.target?.result || "");
        };
        reader.readAsDataURL(file);
    });
}

async function initNewsPage() {
    try {
        await loadTopBarData();
        await loadNews();
    } catch (error) {
        console.error("Error cargando noticias:", error);
        showError("No se pudo cargar la página de noticias.");
    }
}

if (newsForm) {
    newsForm.addEventListener("submit", handleNewsSubmit);
}

if (newsTableBody) {
    newsTableBody.addEventListener("click", handleDeleteNewsClick);
}

if (newsSortFilter) {
    newsSortFilter.addEventListener("change", async function () {
        currentNewsSort = this.value || "recent";

        try {
            await loadNews();
        } catch (error) {
            console.error("Error ordenando noticias:", error);
            await showError("No se pudo actualizar el orden de las publicaciones.");
        }
    });
}

if (newsModalConfirm) {
    newsModalConfirm.addEventListener("click", function () {
        closeModal(true);
    });
}

if (newsModalCancel) {
    newsModalCancel.addEventListener("click", function () {
        closeModal(false);
    });
}

if (newsModal) {
    newsModal.addEventListener("click", function (event) {
        if (event.target === newsModal) {
            closeModal(false);
        }
    });
}

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && newsModal?.classList.contains("is-visible")) {
        closeModal(false);
    }
});

document.addEventListener("DOMContentLoaded", function () {
    initImagePreview();
    initNewsPage();
});
