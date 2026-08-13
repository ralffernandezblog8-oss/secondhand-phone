const API =
    "https://backend-1-y4or.onrender.com";

let mediaList = [];
let currentFilter = "all";

const token =
    localStorage.getItem("token");

const currentUserId =
    localStorage.getItem("userId");

const currentUsername =
    localStorage.getItem("username");

const currentRole =
    localStorage.getItem("role");

loadMedia();

async function loadMedia() {

    try {

        const response =
            await fetch(
                `${API}/api/media`
            );

        const data =
            await response.json();

        if (!response.ok) {

            throw new Error(
                data.message ||
                "Failed to load media"
            );

        }

        mediaList =
            data.media || [];

        currentFilter = "all";

        display(mediaList);

    } catch (error) {

        console.error(error);

        const gallery =
            document.getElementById(
                "gallery"
            );

        if (gallery) {

            gallery.innerHTML = `
                <p class="no-media">
                    Unable to connect to server.
                </p>
            `;

        }

    }

}

function display(list) {

    const gallery =
        document.getElementById(
            "gallery"
        );

    if (!gallery) {
        return;
    }

    gallery.innerHTML = "";

    if (
        !list ||
        list.length === 0
    ) {

        gallery.innerHTML = `
            <p class="no-media">
                No media found.
            </p>
        `;

        return;

    }

    list.forEach(item => {

        let media = "";

        if (
            item.type === "photo"
        ) {

            media = `
                <img
                    src="${escapeHTML(item.link)}"
                    alt="${escapeHTML(item.title)}"
                    onerror="
                        this.src='https://placehold.co/400x300?text=No+Image'
                    "
                >
            `;

        }

        else if (
            item.type === "video"
        ) {

            media = `
                <video controls>

                    <source
                        src="${escapeHTML(item.link)}"
                    >

                    Your browser does not support video.

                </video>
            `;

        }

        else if (
            item.type === "youtube"
        ) {

            const id =
                youtubeID(item.link);

            if (id) {

                media = `
                    <iframe
                        src="https://www.youtube.com/embed/${encodeURIComponent(id)}"
                        allowfullscreen>
                    </iframe>
                `;

            }

            else {

                media = `
                    <div class="no-media">
                        Invalid YouTube link
                    </div>
                `;

            }

        }

        else if (
            item.type === "drivePhoto"
        ) {

            const photoURL =
                drivePhoto(item.link);

            if (photoURL) {

                media = `
                    <img
                        src="${escapeHTML(photoURL)}"
                        alt="${escapeHTML(item.title)}"
                        onerror="
                            this.src='https://placehold.co/400x300?text=No+Image'
                        "
                    >
                `;

            }

            else {

                media = `
                    <div class="no-media">
                        Invalid Google Drive link
                    </div>
                `;

            }

        }

        else if (
            item.type === "driveVideo"
        ) {

            const videoURL =
                driveVideo(item.link);

            if (videoURL) {

                media = `
                    <iframe
                        src="${escapeHTML(videoURL)}"
                        allowfullscreen>
                    </iframe>
                `;

            }

            else {

                media = `
                    <div class="no-media">
                        Invalid Google Drive video link
                    </div>
                `;

            }

        }

        else {

            media = `
                <div class="no-media">
                    Unsupported media type
                </div>
            `;

        }

        let deleteButton = "";

        if (token) {

            if (
                currentRole === "admin"
            ) {

                deleteButton = `
                    <button
                        class="delete-media-btn"
                        data-id="${item.id}">
                        Delete
                    </button>
                `;

            }

            else if (
                String(item.user_id) ===
                String(currentUserId)
            ) {

                deleteButton = `
                    <button
                        class="delete-media-btn"
                        data-id="${item.id}">
                        Delete
                    </button>
                `;

            }

        }

        let messageButton = "";

        const fbLink =
            item.fb_link ||
            item.fbLink ||
            "";

        if (fbLink) {

            messageButton = `
                <button
                    class="messageBtn"
                    data-link="${escapeHTML(fbLink)}">
                    Message
                </button>
            `;

        }

        const owner =
            item.username ||
            "Unknown";

        const card =
            document.createElement(
                "div"
            );

        card.className =
            "card";

        card.innerHTML = `

            ${media}

            <div class="info">

                <h3>
                    ${escapeHTML(
                        item.title
                    )}
                </h3>

                <p class="price">
                    Price:
                    ₱${escapeHTML(
                        String(
                            item.price || "0"
                        )
                    )}
                </p>

                <p class="owner">
                    Added by:
                    ${escapeHTML(owner)}
                </p>

                <a
                    href="index2.html?gallery=${encodeURIComponent(item.id)}"
                    class="gallery-btn">
                    Details
                </a>

                ${deleteButton}

                ${messageButton}

            </div>

        `;

        const deleteBtn =
            card.querySelector(
                ".delete-media-btn"
            );

        if (deleteBtn) {

            deleteBtn.addEventListener(
                "click",
                function () {

                    removeMedia(
                        item.id
                    );

                }
            );

        }

        const messageBtn =
            card.querySelector(
                ".messageBtn"
            );

        if (messageBtn) {

            messageBtn.addEventListener(
                "click",
                function () {

                    openMessage(
                        this.dataset.link
                    );

                }
            );

        }

        gallery.appendChild(
            card
        );

    });

}

function showMyItems() {

    if (!token) {

        alert(
            "Please login first."
        );

        window.location.href =
            "login.html";

        return;

    }

    currentFilter =
        "my";

    const myItems =
        mediaList.filter(
            item => {

                return (
                    String(item.user_id) ===
                    String(currentUserId)
                );

            }
        );

    display(myItems);

}

function showAllItems() {

    currentFilter =
        "all";

    display(
        mediaList
    );

}

async function addMedia() {

    if (!token) {

        alert(
            "Please login first."
        );

        window.location.href =
            "login.html";

        return;

    }

    const title =
        document
            .getElementById("title")
            .value
            .trim();

    const price =
        document
            .getElementById("price")
            .value
            .trim();

    const link =
        document
            .getElementById("link")
            .value
            .trim();

    const fbLink =
        document
            .getElementById("fbLink")
            .value
            .trim();

    const selectedType =
        document
            .getElementById("type")
            .value;

    if (
        title === "" ||
        link === ""
    ) {

        alert(
            "Title and link are required."
        );

        return;

    }

    let type =
        selectedType;

    if (
        type === "auto"
    ) {

        if (
            isYoutube(link)
        ) {

            type =
                "youtube";

        }

        else if (
            isDrive(link)
        ) {

            type =
                "drivePhoto";

        }

        else if (
            isVideo(link)
        ) {

            type =
                "video";

        }

        else {

            type =
                "photo";

        }

    }

    try {

        const response =
            await fetch(
                `${API}/api/media`,
                {

                    method: "POST",

                    headers: {

                        "Content-Type":
                            "application/json",

                        "Authorization":
                            `Bearer ${token}`

                    },

                    body:
                        JSON.stringify({

                            title:
                                title,

                            price:
                                price || 0,

                            link:
                                link,

                            fbLink:
                                fbLink,

                            type:
                                type

                        })

                }
            );

        const data =
            await response.json();

        if (!response.ok) {

            throw new Error(
                data.message ||
                "Failed to add media"
            );

        }

        document
            .getElementById("title")
            .value = "";

        document
            .getElementById("price")
            .value = "";

        document
            .getElementById("link")
            .value = "";

        document
            .getElementById("fbLink")
            .value = "";

        document
            .getElementById("type")
            .value = "auto";

        await loadMedia();

        closeModal();

    }

    catch (error) {

        console.error(error);

        alert(
            error.message ||
            "Failed to add media."
        );

    }

}

async function removeMedia(id) {

    if (!token) {

        alert(
            "Please login first."
        );

        return;

    }

    const confirmDelete =
        confirm(
            "Delete this media and all its gallery items?"
        );

    if (!confirmDelete) {
        return;
    }

    try {

        const response =
            await fetch(
                `${API}/api/media/${id}`,
                {

                    method: "DELETE",

                    headers: {

                        "Authorization":
                            `Bearer ${token}`

                    }

                }
            );

        const data =
            await response.json();

        if (!response.ok) {

            throw new Error(
                data.message ||
                "Failed to delete media"
            );

        }

        await loadMedia();

    }

    catch (error) {

        console.error(error);

        alert(
            error.message ||
            "Failed to delete media."
        );

    }

}

function searchMedia() {

    const search =
        document.getElementById(
            "search"
        );

    if (!search) {
        return;
    }

    const keyword =
        search.value
            .toLowerCase()
            .trim();

    let filtered =
        mediaList;

    if (
        currentFilter === "my"
    ) {

        filtered =
            filtered.filter(
                item => {

                    return (
                        String(item.user_id) ===
                        String(currentUserId)
                    );

                }
            );

    }

    if (
        keyword !== ""
    ) {

        filtered =
            filtered.filter(
                item => {

                    const title =
                        String(
                            item.title || ""
                        )
                        .toLowerCase();

                    const price =
                        String(
                            item.price || ""
                        )
                        .toLowerCase();

                    const username =
                        String(
                            item.username || ""
                        )
                        .toLowerCase();

                    return (
                        title.includes(
                            keyword
                        )

                        ||

                        price.includes(
                            keyword
                        )

                        ||

                        username.includes(
                            keyword
                        )
                    );

                }
            );

    }

    display(
        filtered
    );

}

function isYoutube(link) {

    return (
        link.includes(
            "youtube.com"
        )

        ||

        link.includes(
            "youtu.be"
        )
    );

}

function youtubeID(url) {

    try {

        const parsed =
            new URL(url);

        if (
            parsed.hostname.includes(
                "youtube.com"
            )

            &&

            parsed.searchParams.get(
                "v"
            )
        ) {

            return parsed
                .searchParams
                .get("v");

        }

        if (
            parsed.hostname.includes(
                "youtube.com"
            )

            &&

            parsed.pathname.startsWith(
                "/embed/"
            )
        ) {

            return parsed
                .pathname
                .split("/embed/")[1]
                .split("/")[0];

        }

        if (
            parsed.hostname.includes(
                "youtu.be"
            )
        ) {

            return parsed
                .pathname
                .substring(1)
                .split("/")[0];

        }

        return "";

    }

    catch {

        return "";

    }

}

function isVideo(link) {

    return /\.(mp4|webm|ogg)(\?.*)?$/i
        .test(link);

}

function isDrive(link) {

    return link.includes(
        "drive.google.com"
    );

}

function driveID(link) {

    try {

        const match =
            link.match(
                /\/d\/([^\/]+)/
            );

        if (match) {

            return match[1];

        }

        const url =
            new URL(link);

        return (
            url.searchParams.get(
                "id"
            ) || ""
        );

    }

    catch {

        return "";

    }

}

function drivePhoto(link) {

    const id =
        driveID(link);

    if (!id) {
        return "";
    }

    return (
        `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w1000`
    );

}

function driveVideo(link) {

    const id =
        driveID(link);

    if (!id) {
        return "";
    }

    return (
        `https://drive.google.com/file/d/${encodeURIComponent(id)}/preview`
    );

}

function openMessage(link) {

    if (!link) {
        return;
    }

    window.open(
        link,
        "_blank"
    );

}

function openModal() {

    const modal =
        document.getElementById(
            "mediaModal"
        );

    if (modal) {

        modal.style.display =
            "flex";

    }

}

function closeModal() {

    const modal =
        document.getElementById(
            "mediaModal"
        );

    if (modal) {

        modal.style.display =
            "none";

    }

}

function logout() {

    localStorage.removeItem(
        "token"
    );

    localStorage.removeItem(
        "userId"
    );

    localStorage.removeItem(
        "username"
    );

    localStorage.removeItem(
        "role"
    );

    window.location.href =
        "login.html";

}

function updateAuthButtons() {

    const loginBtn =
        document.querySelector(
            ".login-btn"
        );

    const registerBtn =
        document.querySelector(
            ".register-btn"
        );

    const logoutBtn =
        document.querySelector(
            ".logout-btn"
        );

    const addBtn =
        document.querySelector(
            ".add-media-btn"
        );

    const filterButtons =
        document.querySelector(
            ".item-filter-buttons"
        );

    if (token) {

        if (loginBtn) {

            loginBtn.style.display =
                "none";

        }

        if (registerBtn) {

            registerBtn.style.display =
                "none";

        }

        if (logoutBtn) {

            logoutBtn.style.display =
                "inline-flex";

        }

        if (addBtn) {

            addBtn.style.display =
                "inline-flex";

        }

        if (filterButtons) {

            filterButtons.style.display =
                "flex";

        }

    }

    else {

        if (loginBtn) {

            loginBtn.style.display =
                "inline-flex";

        }

        if (registerBtn) {

            registerBtn.style.display =
                "inline-flex";

        }

        if (logoutBtn) {

            logoutBtn.style.display =
                "none";

        }

        if (addBtn) {

            addBtn.style.display =
                "none";

        }

        if (filterButtons) {

            filterButtons.style.display =
                "none";

        }

    }

}

function escapeHTML(value) {

    return String(value)

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );

}

window.addEventListener(
    "click",
    function(event) {

        const modal =
            document.getElementById(
                "mediaModal"
            );

        if (
            modal &&
            event.target === modal
        ) {

            closeModal();

        }

    }
);

document.addEventListener(
    "DOMContentLoaded",
    function() {

        updateAuthButtons();

        const search =
            document.getElementById(
                "search"
            );

        if (search) {

            search.addEventListener(
                "input",
                searchMedia
            );

        }

    }
);