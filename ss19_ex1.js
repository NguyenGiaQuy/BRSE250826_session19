const STORAGE_KEY = "users";

let registerForm = document.getElementById("registerForm");
let emailInput = document.getElementById("email");
let passwordInput = document.getElementById("password");
let confirmInput = document.getElementById("confirmPassword");
let emailError = document.getElementById("emailError");
let passwordError = document.getElementById("passwordError");
let confirmError = document.getElementById("confirmError");
let message = document.getElementById("message");

function getUsers() {
    let data = localStorage.getItem(STORAGE_KEY);
    if (data === null) {
        return [];
    }

    try {
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
}

function saveUsers(users) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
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

registerForm.addEventListener("submit", function (event) {
    event.preventDefault();

    let email = emailInput.value.trim();
    let password = passwordInput.value;
    let confirmPassword = confirmInput.value;
    let isValid = true;

    setError(emailInput, emailError, "");
    setError(passwordInput, passwordError, "");
    setError(confirmInput, confirmError, "");
    showMessage("", "");

    let emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (email === "") {
        setError(emailInput, emailError, "Email không được bỏ trống");
        isValid = false;
    } else if (!emailPattern.test(email)) {
        setError(emailInput, emailError, "Email không đúng định dạng");
        isValid = false;
    }

    if (password === "") {
        setError(passwordInput, passwordError, "Mật khẩu không được bỏ trống");
        isValid = false;
    }

    if (confirmPassword === "") {
        setError(confirmInput, confirmError, "Vui lòng xác nhận mật khẩu");
        isValid = false;
    } else if (password !== confirmPassword) {
        setError(confirmInput, confirmError, "Mật khẩu xác nhận không trùng khớp");
        isValid = false;
    }

    if (!isValid) {
        return;
    }

    let users = getUsers();

    let isExist = false;
    for (let i = 0; i < users.length; i++) {
        if (users[i].email.toLowerCase() === email.toLowerCase()) {
            isExist = true;
            break;
        }
    }

    if (isExist) {
        setError(emailInput, emailError, "Email này đã được đăng ký");
        showMessage("Đăng ký thất bại!", "fail");
        return;
    }

    users.push({
        id: Date.now(),
        email: email,
        password: password
    });
    saveUsers(users);

    showMessage("Đăng ký thành công!", "success");
    registerForm.reset();
});

let inputs = [emailInput, passwordInput, confirmInput];
let errors = [emailError, passwordError, confirmError];

for (let i = 0; i < inputs.length; i++) {
    inputs[i].addEventListener("input", function () {
        setError(inputs[i], errors[i], "");
    });
}
