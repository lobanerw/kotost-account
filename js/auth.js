
const AUTH_URL =
    "https://mrxxueoqdrqtbslrsbjw.supabase.co/functions/v1/kotost-auth";

const API_KEY = "sb_publishable_1ECYtGs_MCGe4IirZqjgEQ_1Zpdg76P";

function saveSession(data) {
    if (data.access_token) {
        localStorage.setItem("kotost_access_token", data.access_token);
    }

    if (data.refresh_token) {
        localStorage.setItem("kotost_refresh_token", data.refresh_token);
    }

    if (data.user?.username) {
        localStorage.setItem("kotost_username", data.user.username);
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
        throw new Error(data.error || data.message || "Ошибка авторизации");
    }

    return data;
}

function showMessage(text, success = false) {
    const message = document.getElementById("message");

    message.textContent = text;
    message.className = success
        ? "message success"
        : "message error";
}

// ВХОД
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;

        const button = loginForm.querySelector("button");
        button.disabled = true;

        try {
            const data = await authRequest("login", username, password);

            saveSession(data);

            if (!data.access_token) {
                throw new Error("Сервер не вернул токен доступа");
            }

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

        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;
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
            const data = await authRequest("register", username, password);

            if (data.access_token) {
                saveSession(data);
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
