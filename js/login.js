const SUPABASE_URL = "https://nbcxqbooivodgzjtmqgf.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_3UHnHjCDgviDJP2GfsrRHg_SxIlrW_A";

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const loginButton = document.getElementById("loginButton");
const loginError = document.getElementById("loginError");

function showError(message) {
    loginError.textContent = message;
}

function clearError() {
    loginError.textContent = "";
}

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    clearError();

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
        showError("Debes introducir el correo y la contraseña.");
        return;
    }

    try {
        loginButton.disabled = true;
        loginButton.textContent = "Entrando...";

        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email,
            password
        });

        if (error) {
            console.error("Error real login:", error);
            throw error;
        }

        console.log("Login correcto:", data);

        // Redirección tras login
        window.location.href = "dashboard.html";

    } catch (error) {
        showError(error.message || "No se pudo iniciar sesión.");
    } finally {
        loginButton.disabled = false;
        loginButton.textContent = "Ingresar";
    }
});