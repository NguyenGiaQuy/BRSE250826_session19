const CURRENT_KEY = "currentUser";

let welcome = document.getElementById("welcome");
let logoutBtn = document.getElementById("logoutBtn");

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

let user = getLoggedInUser();

if (user === null) {
    window.location.href = "ss19_ex3.html";
} else {
    welcome.innerHTML = "Xin chào, <strong></strong>!<br>Bạn đã đăng nhập thành công.";
    welcome.querySelector("strong").textContent = user.email;

    if (user.expiresAt) {
        let expires = new Date(user.expiresAt).toLocaleString("vi-VN");
        welcome.innerHTML += "<br>Phiên đăng nhập được ghi nhớ đến: " + expires;
    } else {
        welcome.innerHTML += "<br>Phiên đăng nhập sẽ kết thúc khi đóng trình duyệt.";
    }
}

logoutBtn.addEventListener("click", function () {
    localStorage.removeItem(CURRENT_KEY);
    sessionStorage.removeItem(CURRENT_KEY);
    window.location.href = "ss19_ex3.html";
});
