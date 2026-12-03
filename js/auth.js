
const AUTH_URL =
    "https://mrxxueoqdrqtbslrsbjw.supabase.co/functions/v1/kotost-auth";

const API_KEY = "sb_publishable_1ECYtGs_MCGe4IirZqjgEQ_1Zpdg76P";

function saveSession(data, username) {
    if (data.access_token) {
        localStorage.setItem("kotost_access_token", data.access_token);
    }

    if (data.refresh_token) {
        localStorage.setItem("kotost_refresh_token", data.refresh_token);
    }

    const accountName =
        data.user?.username ||
        data.username ||
        username;

    if (accountName) {
        localStorage.setItem("kotost_username", accountName);
    }
}

async function authRequest(action, username, password) {
    const response = await fetch(AUTH_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "apikey": API_KEY
        },
        body: JSON.stringify({
            action,
            username,
            password
        })
    });

    const data = await response.json();

    if (!response.ok || data.error) {
        throw new Error(
            data.error || data.message || "Ошибка авторизации"
        );
    }

    return data;
}

function showMessage(text, success = false) {
    const message = document.getElementById("message");

    if (!message) return;

    message.textContent = text;
    message.className = success
        ? "message success"
        : "message error";
}

// Отображение аккаунта в шапке
function updateAccountUI() {
    const accountNav = document.getElementById("accountNav");
    const authButtons = document.getElementById("authButtons");
    const loggedIn = document.getElementById("loggedIn");

    const username = localStorage.getItem("kotost_username");
    const token = localStorage.getItem("kotost_access_token");

    if (accountNav) {
        accountNav.replaceChildren();

        if (username && token) {
            const container = document.createElement("div");
            container.className = "account-controls";

            const name = document.createElement("span");
            name.className = "account-label";
            name.textContent = username;

            const logout = document.createElement("button");
            logout.className = "button secondary";
            logout.textContent = "Выйти";

            logout.addEventListener("click", logoutAccount);

            container.append(name, logout);
            accountNav.appendChild(container);
        } else {
            const label = document.createElement("span");
            label.className = "account-label";
            label.textContent = "ACCOUNT";
            accountNav.appendChild(label);
        }
    }

    if (authButtons) {
        authButtons.hidden = !!(username && token);
    }

    if (loggedIn) {
        loggedIn.hidden = !(username && token);
    }
}

// Выход из аккаунта
function logoutAccount() {
    localStorage.removeItem("kotost_access_token");
    localStorage.removeItem("kotost_refresh_token");
    localStorage.removeItem("kotost_username");

    updateAccountUI();

    if (window.location.pathname.endsWith("/profile.html")) {
        window.location.href = "index.html";
    }
}

// ВХОД
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const username =
            document.getElementById("username").value.trim();

        const password =
            document.getElementById("password").value;

        const button = loginForm.querySelector("button");
        button.disabled = true;

        try {
            const data = await authRequest("login", username, password);

            if (!data.access_token) {
                throw new Error("Сервер не вернул токен доступа");
            }

            saveSession(data, username);

            showMessage("Вход выполнен!", true);

            setTimeout(() => {
                window.location.href = "index.html";
            }, 700);

        } catch (error) {
            showMessage(error.message);
        } finally {
            button.disabled = false;
        }
    });
}

// РЕГИСТРАЦИЯ
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const username =
            document.getElementById("username").value.trim();

        const password =
            document.getElementById("password").value;

        const confirmPassword =
            document.getElementById("confirmPassword").value;

        const button = registerForm.querySelector("button");

        if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) {
            showMessage("Логин должен содержать 3–20 латинских букв, цифр или _");
            return;
        }

        if (password.length < 8 || password.length > 128) {
            showMessage("Пароль должен содержать от 8 до 128 символов");
            return;
        }

        if (password !== confirmPassword) {
            showMessage("Пароли не совпадают");
            return;
        }

        button.disabled = true;

        try {
            const data = await authRequest(
                "register",
                username,
                password
            );

            if (data.access_token) {
                saveSession(data, username);

                showMessage("Аккаунт создан!", true);

                setTimeout(() => {
                    window.location.href = "index.html";
                }, 700);
            } else {
                showMessage("Аккаунт создан! Теперь войди.", true);

                setTimeout(() => {
                    window.location.href = "login.html";
                }, 1000);
            }

        } catch (error) {
            showMessage(error.message);
        } finally {
            button.disabled = false;
        }
    });
}

// Запуск при открытии страницы
updateAccountUI();
