const SIDEBAR_HTML_CACHE_KEY = "walkpaws_sidebar_html_v2";
const SIDEBAR_PROFILE_CACHE_KEY = "walkpaws_sidebar_profile_v2";
const SIDEBAR_DEFAULT_PHOTO = "images/default-user.svg";
const SIDEBAR_SUPABASE_URL = "https://nbcxqbooivodgzjtmqgf.supabase.co";
const SIDEBAR_SUPABASE_ANON_KEY = "sb_publishable_3UHnHjCDgviDJP2GfsrRHg_SxIlrW_A";

function getSidebarClient() {
    return supabase.createClient(SIDEBAR_SUPABASE_URL, SIDEBAR_SUPABASE_ANON_KEY);
}

function getCachedSidebarHtml() {
    try {
        return sessionStorage.getItem(SIDEBAR_HTML_CACHE_KEY) || "";
    } catch (error) {
        console.warn("No se pudo leer la cache del sidebar:", error);
        return "";
    }
}

function setCachedSidebarHtml(html) {
    try {
        sessionStorage.setItem(SIDEBAR_HTML_CACHE_KEY, html);
    } catch (error) {
        console.warn("No se pudo guardar la cache del sidebar:", error);
    }
}

function getCachedSidebarProfile() {
    try {
        const raw = sessionStorage.getItem(SIDEBAR_PROFILE_CACHE_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch (error) {
        console.warn("No se pudo leer la cache del perfil del sidebar:", error);
        return null;
    }
}

function setCachedSidebarProfile(profile) {
    try {
        sessionStorage.setItem(SIDEBAR_PROFILE_CACHE_KEY, JSON.stringify(profile));
    } catch (error) {
        console.warn("No se pudo guardar la cache del perfil del sidebar:", error);
    }
}

function renderSidebarHtml(container, html) {
    if (!container || !html) return false;
    container.innerHTML = html;
    return true;
}

function markActiveSidebarLink(container, activePage) {
    if (!container) return;

    const links = container.querySelectorAll("[data-page]");
    links.forEach(link => {
        link.classList.toggle("active", link.dataset.page === activePage);
    });
}

function hydrateSidebarProfile(container, profile) {
    if (!container || !profile) return;

    const sidebarProfileName = container.querySelector("#sidebarProfileName");
    const sidebarProfileEmail = container.querySelector("#sidebarProfileEmail");
    const sidebarProfilePhoto = container.querySelector("#sidebarProfilePhoto");

    if (sidebarProfileName) {
        sidebarProfileName.textContent = profile.name || "Refugio";
    }

    if (sidebarProfileEmail) {
        sidebarProfileEmail.textContent = profile.email || "";
    }

    if (sidebarProfilePhoto) {
        sidebarProfilePhoto.src = profile.photo || SIDEBAR_DEFAULT_PHOTO;
        sidebarProfilePhoto.onerror = function () {
            this.src = SIDEBAR_DEFAULT_PHOTO;
        };
    }
}

function attachSidebarEvents(container) {
    const logoutButton = container?.querySelector("#logoutButton");
    if (!logoutButton) return;

    logoutButton.addEventListener("click", async function (event) {
        event.preventDefault();

        try {
            const supabaseClient = getSidebarClient();
            await supabaseClient.auth.signOut();
        } catch (error) {
            console.error("No se pudo cerrar sesión:", error);
        } finally {
            window.location.href = "index.html";
        }
    });
}

async function fetchSidebarHtml() {
    const response = await fetch("sidebar.html");
    return response.text();
}

async function fetchSidebarProfile() {
    const supabaseClient = getSidebarClient();

    const { data: authData, error: authError } = await supabaseClient.auth.getUser();
    if (authError) {
        throw authError;
    }

    const user = authData.user;
    if (!user) {
        return null;
    }

    const { data: shelter, error: shelterError } = await supabaseClient
        .from("shelters")
        .select("name, contact_email, photo_url")
        .eq("auth_user_id", user.id)
        .single();

    if (shelterError) {
        throw shelterError;
    }

    return {
        name: shelter?.name || "Refugio",
        email: shelter?.contact_email || user.email || "",
        photo: shelter?.photo_url || SIDEBAR_DEFAULT_PHOTO
    };
}

async function loadSidebar(activePage) {
    const container = document.getElementById("sidebar-container");
    if (!container) return;

    const cachedHtml = getCachedSidebarHtml();
    const hasRenderedFromCache = renderSidebarHtml(container, cachedHtml);

    if (hasRenderedFromCache) {
        markActiveSidebarLink(container, activePage);
        hydrateSidebarProfile(container, getCachedSidebarProfile());
        attachSidebarEvents(container);
    }

    try {
        if (!hasRenderedFromCache) {
            const html = await fetchSidebarHtml();
            renderSidebarHtml(container, html);
            setCachedSidebarHtml(html);
            markActiveSidebarLink(container, activePage);
            attachSidebarEvents(container);
        }

        const profile = await fetchSidebarProfile();
        if (profile) {
            hydrateSidebarProfile(container, profile);
            setCachedSidebarProfile(profile);
        }
    } catch (error) {
        console.error("No se pudo cargar la barra lateral:", error);
    }
}
