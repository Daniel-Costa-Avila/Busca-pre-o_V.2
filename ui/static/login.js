(function () {
    "use strict";

    // Mantem o tema/densidade escolhidos no painel principal tambem na tela de login,
    // para nao haver um "flash" visual diferente entre as duas telas.
    (function applySavedTheme() {
        try {
            const theme = localStorage.getItem("pm_theme") || "apple";
            const density = localStorage.getItem("pm_density") || "comfortable";
            const scale = localStorage.getItem("pm_scale") || "1";
            // Remove as classes padrao vindas do base.html antes de aplicar a
            // preferencia salva, senao as duas ficam ativas ao mesmo tempo.
            document.body.classList.remove("theme-apple", "theme-graphite", "theme-ocean");
            document.body.classList.remove("density-compact", "density-comfortable", "density-spacious");
            document.body.classList.add(`theme-${theme}`, `density-${density}`);
            document.documentElement.style.setProperty("--scale", scale);
        } catch (error) {
            // localStorage pode estar bloqueado (modo privado); segue com o tema padrao.
        }
    })();

    const tabButtons = Array.from(document.querySelectorAll(".tab-btn[data-tab-target]"));
    const tabPanes = Array.from(document.querySelectorAll(".tab-pane"));
    const feedbackEl = document.getElementById("auth-feedback");

    function activateTab(targetId) {
        if (!targetId) return;
        tabButtons.forEach(function (btn) {
            const isActive = btn.dataset.tabTarget === targetId;
            btn.classList.toggle("is-active", isActive);
            btn.setAttribute("aria-selected", isActive ? "true" : "false");
        });
        tabPanes.forEach(function (pane) {
            pane.classList.toggle("is-active", pane.id === targetId);
        });
        setFeedback("", "info");
        const firstField = document.querySelector(`#${targetId} input`);
        if (firstField) firstField.focus();
    }

    tabButtons.forEach(function (btn) {
        btn.addEventListener("click", function () {
            activateTab(btn.dataset.tabTarget);
        });
    });

    function setFeedback(text, kind) {
        if (!feedbackEl) return;
        feedbackEl.textContent = text || "";
        feedbackEl.style.color = kind === "error" ? "#dc2626" : kind === "success" ? "#0f9f6e" : "#637082";
    }

    async function extractError(response) {
        try {
            const data = await response.json();
            if (data && typeof data === "object") {
                if (data.error) return String(data.error);
                if (data.detail) return String(data.detail);
                if (data.message) return String(data.message);
            }
        } catch (jsonErr) {
            // segue para o fallback de texto puro
        }
        return `Falha inesperada (HTTP ${response.status}).`;
    }

    function setBusy(button, busyLabel) {
        if (!button) return function () {};
        const originalLabel = button.textContent;
        button.disabled = true;
        button.textContent = busyLabel;
        return function restore() {
            button.disabled = false;
            button.textContent = originalLabel;
        };
    }

    // Toggle "mostrar senha": aceita um ou varios ids separados por virgula.
    document.querySelectorAll("[data-show-password-for]").forEach(function (checkbox) {
        const targetIds = String(checkbox.dataset.showPasswordFor || "").split(",").map(function (id) {
            return id.trim();
        }).filter(Boolean);
        checkbox.addEventListener("change", function () {
            targetIds.forEach(function (id) {
                const input = document.getElementById(id);
                if (input) input.type = checkbox.checked ? "text" : "password";
            });
        });
    });

    async function postJson(path, payload) {
        return fetch(path, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });
    }

    const loginForm = document.getElementById("login-form");
    if (loginForm) {
        loginForm.addEventListener("submit", async function (event) {
            event.preventDefault();
            const email = document.getElementById("login-email").value.trim();
            const password = document.getElementById("login-password").value;
            if (!email || !password) {
                setFeedback("Informe e-mail e senha.", "error");
                return;
            }
            const restore = setBusy(document.getElementById("btn-login-submit"), "Entrando...");
            try {
                const response = await postJson("/api/auth/login", { email, password });
                if (!response.ok) {
                    setFeedback(await extractError(response), "error");
                    return;
                }
                setFeedback("Login realizado. Redirecionando...", "success");
                window.location.href = "/";
            } catch (error) {
                setFeedback(`Nao foi possivel entrar: ${error.message}`, "error");
            } finally {
                restore();
            }
        });
    }

    const registerForm = document.getElementById("register-form");
    if (registerForm) {
        registerForm.addEventListener("submit", async function (event) {
            event.preventDefault();
            const fullName = document.getElementById("register-name").value.trim();
            const email = document.getElementById("register-email").value.trim();
            const password = document.getElementById("register-password").value;
            const passwordConfirm = document.getElementById("register-password-confirm").value;

            if (!fullName || !email || !password) {
                setFeedback("Preencha nome, e-mail e senha.", "error");
                return;
            }
            if (password !== passwordConfirm) {
                setFeedback("As senhas informadas nao coincidem.", "error");
                return;
            }
            if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
                setFeedback("A senha deve ter ao menos 8 caracteres, incluindo letras e numeros.", "error");
                return;
            }

            const restore = setBusy(document.getElementById("btn-register-submit"), "Enviando...");
            try {
                const response = await postJson("/api/auth/register", { full_name: fullName, email, password });
                const data = await response.json().catch(function () { return {}; });
                if (!response.ok) {
                    setFeedback(data.error || `Falha inesperada (HTTP ${response.status}).`, "error");
                    return;
                }
                if (data.status === "approved") {
                    setFeedback("Cadastro aprovado automaticamente. Redirecionando...", "success");
                    window.location.href = "/";
                    return;
                }
                setFeedback(data.message || "Cadastro recebido. Aguarde a aprovacao de um administrador.", "success");
                registerForm.reset();
                activateTab("tab-pane-login");
            } catch (error) {
                setFeedback(`Nao foi possivel concluir o cadastro: ${error.message}`, "error");
            } finally {
                restore();
            }
        });
    }

    const btnGotoForgot = document.getElementById("btn-goto-forgot");
    if (btnGotoForgot) {
        btnGotoForgot.addEventListener("click", function () {
            activateTab("tab-pane-forgot");
        });
    }

    const btnBackToLogin = document.getElementById("btn-back-to-login");
    if (btnBackToLogin) {
        btnBackToLogin.addEventListener("click", function () {
            activateTab("tab-pane-login");
        });
    }

    const forgotForm = document.getElementById("forgot-form");
    if (forgotForm) {
        forgotForm.addEventListener("submit", async function (event) {
            event.preventDefault();
            const email = document.getElementById("forgot-email").value.trim();
            if (!email) {
                setFeedback("Informe o e-mail cadastrado.", "error");
                return;
            }
            const restore = setBusy(document.getElementById("btn-forgot-submit"), "Enviando...");
            try {
                const response = await postJson("/api/auth/forgot-password", { email });
                const data = await response.json().catch(function () { return {}; });
                setFeedback(data.message || "Se o e-mail estiver cadastrado, enviaremos instrucoes de redefinicao.", "success");
            } catch (error) {
                setFeedback(`Nao foi possivel processar o pedido: ${error.message}`, "error");
            } finally {
                restore();
            }
        });
    }

    const btnCancelReset = document.getElementById("btn-cancel-reset");
    if (btnCancelReset) {
        btnCancelReset.addEventListener("click", function () {
            const url = new URL(window.location.href);
            url.searchParams.delete("mode");
            url.searchParams.delete("token");
            window.history.replaceState({}, "", url.toString());
            activateTab("tab-pane-login");
        });
    }

    const resetForm = document.getElementById("reset-form");
    if (resetForm) {
        resetForm.addEventListener("submit", async function (event) {
            event.preventDefault();
            const token = document.getElementById("reset-token").value.trim();
            const password = document.getElementById("reset-password").value;
            const passwordConfirm = document.getElementById("reset-password-confirm").value;
            if (!token) {
                setFeedback("Link de redefinicao invalido. Solicite um novo.", "error");
                return;
            }
            if (password !== passwordConfirm) {
                setFeedback("As senhas informadas nao coincidem.", "error");
                return;
            }
            if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
                setFeedback("A senha deve ter ao menos 8 caracteres, incluindo letras e numeros.", "error");
                return;
            }
            const restore = setBusy(document.getElementById("btn-reset-submit"), "Salvando...");
            try {
                const response = await postJson("/api/auth/reset-password", { token, new_password: password });
                const data = await response.json().catch(function () { return {}; });
                if (!response.ok) {
                    setFeedback(data.error || `Falha inesperada (HTTP ${response.status}).`, "error");
                    return;
                }
                setFeedback(data.message || "Senha redefinida com sucesso. Faca login com a nova senha.", "success");
                resetForm.reset();
                const url = new URL(window.location.href);
                url.searchParams.delete("mode");
                url.searchParams.delete("token");
                window.history.replaceState({}, "", url.toString());
                activateTab("tab-pane-login");
            } catch (error) {
                setFeedback(`Nao foi possivel redefinir a senha: ${error.message}`, "error");
            } finally {
                restore();
            }
        });
    }

    // Link de redefinicao vindo do e-mail: /login?mode=reset&token=...
    (function bootstrapFromQuery() {
        const params = new URLSearchParams(window.location.search);
        if (params.get("mode") === "reset" && params.get("token")) {
            document.getElementById("reset-token").value = params.get("token");
            activateTab("tab-pane-reset");
        }
    })();
})();
