const USERS_KEY = "users";
const CURRENT_KEY = "currentUser";
const REMEMBER_TIME = 24 * 60 * 60 * 1000;

let loginForm = document.getElementById("loginForm");
let emailInput = document.getElementById("email");
let passwordInput = document.getElementById("password");
let emailError = document.getElementById("emailError");
let passwordError = document.getElementById("passwordError");
let rememberInput = document.getElementById("remember");
let toggleBtn = document.getElementById("togglePassword");
let message = document.getElementById("message");

function getUsers() {
    try {
        return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch (error) {
        return [];
    }
}

function getLoggedInUser() {
    let data = localStorage.getItem(CURRENT_KEY) || sessionStorage.getItem(CURRENT_KEY);
    if (data === null) return null;

    try {
        let session = JSON.parse(data);
        if (session.expiresAt && Date.now() > session.expiresAt) {
            localStorage.removeItem(CURRENT_KEY);
            return null;
        }
        return session;
    } catch (error) {
        return null;
    }
}

function setError(input, errorElement, text) {
    errorElement.textContent = text;
    if (text === "") {
        input.classList.remove("invalid");
    } else {
        input.classList.add("invalid");
    }
}

function showMessage(text, type) {
    message.textContent = text;
    message.className = "message " + type;
}

if (getLoggedInUser() !== null) {
    window.location.href = "ss19_ex3_home.html";
}

toggleBtn.addEventListener("click", function () {
    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        toggleBtn.classList.add("showing");
        toggleBtn.setAttribute("aria-label", "Ẩn mật khẩu");
    } else {
        passwordInput.type = "password";
        toggleBtn.classList.remove("showing");
        toggleBtn.setAttribute("aria-label", "Hiện mật khẩu");
    }
});

loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    let email = emailInput.value.trim();
    let password = passwordInput.value;
    let isValid = true;

    setError(emailInput, emailError, "");
    setError(passwordInput, passwordError, "");
    showMessage("", "");

    if (email === "") {
        setError(emailInput, emailError, "Email không được bỏ trống");
        isValid = false;
    }

    if (password === "") {
        setError(passwordInput, passwordError, "Mật khẩu không được bỏ trống");
        isValid = false;
    }

    if (!isValid) return;

    let users = getUsers();
    let user = users.find(function (item) {
        return item.email.toLowerCase() === email.toLowerCase() && item.password === password;
    });

    if (!user) {
        showMessage("Email hoặc mật khẩu không đúng!", "fail");
        return;
    }

    let session = {
        id: user.id,
        email: user.email,
        loginAt: Date.now()
    };

    localStorage.removeItem(CURRENT_KEY);
    sessionStorage.removeItem(CURRENT_KEY);

    if (rememberInput.checked) {
        session.expiresAt = Date.now() + REMEMBER_TIME;
        localStorage.setItem(CURRENT_KEY, JSON.stringify(session));
    } else {
        sessionStorage.setItem(CURRENT_KEY, JSON.stringify(session));
    }

    showMessage("Đăng nhập thành công! Đang chuyển trang...", "success");

    setTimeout(function () {
        window.location.href = "ss19_ex3_home.html";
    }, 1000);
});

emailInput.addEventListener("input", function () {
    setError(emailInput, emailError, "");
});

passwordInput.addEventListener("input", function () {
    setError(passwordInput, passwordError, "");
});
