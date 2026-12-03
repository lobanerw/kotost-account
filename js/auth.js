const KOTOST_AUTH_URL =
    "https://mrxxueoqdrqtbslrsbjw.supabase.co/functions/v1/kotost-auth";

const KOTOST_API_KEY =
    "sb_publishable_1ECYtGs_MCGe4IirZqjgEQ_1Zpdg76P";

const TOKEN_KEY = "kotost_access_token";
const REFRESH_KEY = "kotost_refresh_token";
const USERNAME_KEY = "kotost_username";

document.addEventListener("DOMContentLoaded", () => {
    updateAccountInterface();
    setupAuthForms();
    setupProfilePage();
});

/* Запросы к Supabase */

async function kotostRequest(action, options = {}) {
    const token = localStorage.getItem(TOKEN_KEY);

    const headers = {
        apikey: KOTOST_API_KEY,
        ...options.headers
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(KOTOST_AUTH_URL, {
        method: "POST",
        headers,
        body: options.body
    });

    let data;

    try {
        data = await response.json();
    } catch {
        throw new Error("Сервер вернул некорректный ответ");
    }

    if (!response.ok) {
        throw new Error(data.error || "Ошибка сервера");
    }

    return data;
}

/* Сохранение и удаление авторизации */

function saveAccount(data) {
    if (data.access_token) {
        localStorage.setItem(TOKEN_KEY, data.access_token);
    }

    if (data.refresh_token) {
        localStorage.setItem(REFRESH_KEY, data.refresh_token);
    }

    if (data.user && data.user.username) {
        localStorage.setItem(USERNAME_KEY, data.user.username);
    }
}

function logoutAccount() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(USERNAME_KEY);

    window.location.href = "index.html";
}

/* Кнопки в шапке и подвале */

function updateAccountInterface() {
    const token = localStorage.getItem(TOKEN_KEY);
    const username = localStorage.getItem(USERNAME_KEY);

    const containers = [
        document.getElementById("headerAuth"),
        document.getElementById("footerAuth")
    ];

    containers.forEach(container => {
        if (!container) return;

        if (token && username) {
            container.innerHTML = `
                <div class="auth-buttons">
                    <a class="account-name" href="profile.html">
                        ${escapeHTML(username)}
                    </a>
                    <button class="button secondary" type="button"
                        data-logout>
                        Выйти
                    </button>
                </div>
            `;
        } else {
            container.innerHTML = `
                <div class="auth-buttons">
                    <a class="button secondary" href="login.html">
                        Войти
                    </a>
                    <a class="button primary" href="register.html">
                        Регистрация
                    </a>
                </div>
            `;
        }
    });

    document.querySelectorAll("[data-logout]").forEach(button => {
        button.addEventListener("click", logoutAccount);
    });

    const usernameElement = document.getElementById("accountUsername");

    if (usernameElement && token && username) {
        usernameElement.textContent = username;
    }
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const replacements = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return replacements[character];
    });
}

/* Вход и регистрация */

function setupAuthForms() {
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");

    if (loginForm) {
        loginForm.addEventListener("submit", async event => {
            event.preventDefault();

            const username = document
                .getElementById("username")
                ?.value.trim();

            const password = document
                .getElementById("password")
                ?.value;

            const message = document.getElementById("authMessage");

            showAuthMessage(message, "Выполняется вход...", "");

            try {
                const data = await kotostRequest("login", {
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        action: "login",
                        username,
                        password
                    })
                });

                saveAccount(data);
                window.location.href = "index.html";
            } catch (error) {
                showAuthMessage(message, error.message, "error");
            }
        });
    }

    if (registerForm) {
        registerForm.addEventListener("submit", async event => {
            event.preventDefault();

            const username = document
                .getElementById("username")
                ?.value.trim();

            const password = document
                .getElementById("password")
                ?.value;

            const message = document.getElementById("authMessage");

            showAuthMessage(message, "Создаётся аккаунт...", "");

            try {
                const data = await kotostRequest("register", {
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        action: "register",
                        username,
                        password
                    })
                });

                saveAccount(data);
                window.location.href = "index.html";
            } catch (error) {
                showAuthMessage(message, error.message, "error");
            }
        });
    }
}

function showAuthMessage(element, message, type) {
    if (!element) return;

    element.textContent = message;
    element.className = "message";

    if (type === "success") {
        element.classList.add("success");
    }
}

/* Страница профиля */

function setupProfilePage() {
    const avatarElement = document.getElementById("profileAvatar");

    // Если на странице нет аватарки, это не страница профиля.
    if (!avatarElement) return;

    const usernameElement = document.getElementById("profileUsername");
    const avatarInput = document.getElementById("avatarInput");
    const saveButton = document.getElementById("saveAvatarButton");
    const logoutButton = document.getElementById("logoutButton");
    const messageElement = document.getElementById("profileMessage");

    const token = localStorage.getItem(TOKEN_KEY);

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    let selectedAvatar = null;
    let previewUrl = null;

    function showProfileMessage(message, type = "") {
        if (!messageElement) return;

        messageElement.textContent = message;
        messageElement.className = "profile-message";

        if (type === "success") {
            messageElement.classList.add("success");
        }
    }

    async function loadProfile() {
        try {
            const data = await kotostRequest("profile_get", {
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    action: "profile_get"
                })
            });

            if (data.profile?.username) {
                usernameElement.textContent = data.profile.username;
                localStorage.setItem(USERNAME_KEY, data.profile.username);
            } else {
                usernameElement.textContent =
                    localStorage.getItem(USERNAME_KEY) || "Неизвестно";
            }

            if (data.profile?.avatar_url) {
                avatarElement.src = data.profile.avatar_url;
            }

            updateAccountInterface();
        } catch (error) {
            usernameElement.textContent =
                localStorage.getItem(USERNAME_KEY) || "Неизвестно";

            showProfileMessage(error.message);
        }
    }

    if (avatarInput) {
        avatarInput.addEventListener("change", () => {
            const file = avatarInput.files?.[0];

            if (!file) return;

            const allowedTypes = [
                "image/png",
                "image/jpeg",
                "image/webp"
            ];

            if (!allowedTypes.includes(file.type)) {
                showProfileMessage("Выбери PNG, JPG или WebP.");
                avatarInput.value = "";
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                showProfileMessage("Размер изображения не должен превышать 5 МБ.");
                avatarInput.value = "";
                return;
            }

            selectedAvatar = file;

            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }

            previewUrl = URL.createObjectURL(file);
            avatarElement.src = previewUrl;

            saveButton.disabled = false;
            showProfileMessage("Предпросмотр готов. Не забудь сохранить.", "success");
        });
    }

    if (saveButton) {
        saveButton.addEventListener("click", async () => {
            if (!selectedAvatar) return;

            saveButton.disabled = true;
            showProfileMessage("Сохраняем аватарку...");

            try {
                const formData = new FormData();

                formData.append("action", "avatar_upload");
                formData.append("avatar", selectedAvatar);

                const data = await kotostRequest("avatar_upload", {
                    body: formData
                });

                if (data.profile?.avatar_url) {
                    avatarElement.src = data.profile.avatar_url;
                }

                selectedAvatar = null;
                avatarInput.value = "";

                if (previewUrl) {
                    URL.revokeObjectURL(previewUrl);
                    previewUrl = null;
                }

                showProfileMessage("Аватарка сохранена!", "success");
            } catch (error) {
                showProfileMessage(error.message);
            } finally {
                saveButton.disabled = true;
            }
        });
    }

    if (logoutButton) {
        logoutButton.addEventListener("click", logoutAccount);
    }

    loadProfile();
}
