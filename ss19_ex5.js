const STORAGE_KEY = "bookmarks";

let openModalBtn = document.getElementById("openModalBtn");
let closeModalBtn = document.getElementById("closeModalBtn");
let modal = document.getElementById("modal");
let bookmarkForm = document.getElementById("bookmarkForm");
let nameInput = document.getElementById("websiteName");
let urlInput = document.getElementById("websiteUrl");
let nameError = document.getElementById("nameError");
let urlError = document.getElementById("urlError");
let bookmarkList = document.getElementById("bookmarkList");

let bookmarks = loadBookmarks();

function loadBookmarks() {
    let data = localStorage.getItem(STORAGE_KEY);

    if (data === null) {
        return [
            { id: 1, name: "Google - Search Engine", url: "https://www.google.com" },
            { id: 2, name: "YouTube - Video Sharing", url: "https://www.youtube.com" }
        ];
    }

    try {
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
}

function saveBookmarks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
}

function normalizeUrl(value) {
    let text = value.trim();

    if (!/^https?:\/\//i.test(text)) {
        text = "https://" + text;
    }

    try {
        let url = new URL(text);
        if ((url.protocol !== "http:" && url.protocol !== "https:") || !url.hostname.includes(".")) {
            return null;
        }
        return url.href;
    } catch (error) {
        return null;
    }
}

function createIcon(bookmark) {
    let hostname = new URL(bookmark.url).hostname;

    let img = document.createElement("img");
    img.className = "favicon";
    img.alt = "";
    img.src = "https://www.google.com/s2/favicons?domain=" + encodeURIComponent(hostname) + "&sz=32";

    img.addEventListener("error", function () {
        let letter = document.createElement("span");
        letter.className = "favicon-letter";
        letter.textContent = bookmark.name.charAt(0).toUpperCase();
        img.replaceWith(letter);
    });

    return img;
}

function render() {
    bookmarkList.innerHTML = "";

    if (bookmarks.length === 0) {
        let empty = document.createElement("p");
        empty.className = "empty";
        empty.textContent = "Chưa có bookmark nào. Bấm ADD BOOKMARK để thêm.";
        bookmarkList.appendChild(empty);
        return;
    }

    for (let i = 0; i < bookmarks.length; i++) {
        let bookmark = bookmarks[i];

        let item = document.createElement("div");
        item.className = "bookmark";

        let link = document.createElement("a");
        link.href = bookmark.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.title = bookmark.url;

        let text = document.createElement("span");
        text.textContent = bookmark.name;

        link.appendChild(createIcon(bookmark));
        link.appendChild(text);

        let deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.innerHTML = "&times;";
        deleteBtn.title = "Xóa bookmark";
        deleteBtn.addEventListener("click", function () {
            deleteBookmark(bookmark.id);
        });

        item.appendChild(link);
        item.appendChild(deleteBtn);
        bookmarkList.appendChild(item);
    }
}

function deleteBookmark(id) {
    let bookmark = bookmarks.find(function (item) {
        return item.id === id;
    });

    if (!bookmark) return;

    if (confirm("Bạn có chắc muốn xóa \"" + bookmark.name + "\"?")) {
        bookmarks = bookmarks.filter(function (item) {
            return item.id !== id;
        });
        saveBookmarks();
        render();
    }
}

function openModal() {
    bookmarkForm.reset();
    nameError.textContent = "";
    urlError.textContent = "";
    modal.classList.add("show");
    nameInput.focus();
}

function closeModal() {
    modal.classList.remove("show");
}

openModalBtn.addEventListener("click", openModal);
closeModalBtn.addEventListener("click", closeModal);

modal.addEventListener("click", function (event) {
    if (event.target === modal) {
        closeModal();
    }
});

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && modal.classList.contains("show")) {
        closeModal();
    }
});

bookmarkForm.addEventListener("submit", function (event) {
    event.preventDefault();

    let name = nameInput.value.trim();
    let rawUrl = urlInput.value.trim();
    let isValid = true;

    nameError.textContent = "";
    urlError.textContent = "";

    if (name === "") {
        nameError.textContent = "Vui lòng nhập tên website";
        isValid = false;
    }

    let url = null;
    if (rawUrl === "") {
        urlError.textContent = "Vui lòng nhập địa chỉ website";
        isValid = false;
    } else {
        url = normalizeUrl(rawUrl);
        if (url === null) {
            urlError.textContent = "Địa chỉ website không hợp lệ";
            isValid = false;
        }
    }

    if (!isValid) return;

    let isExist = bookmarks.some(function (item) {
        return item.url === url;
    });

    if (isExist) {
        urlError.textContent = "Website này đã có trong danh sách";
        return;
    }

    bookmarks.push({ id: Date.now(), name: name, url: url });
    saveBookmarks();
    render();
    closeModal();
});

saveBookmarks();
render();
