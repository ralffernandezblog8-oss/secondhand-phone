const API =
    "https://backend-1-y4or.onrender.com";

const token =
    localStorage.getItem("token");

const currentUserId =
    Number(
        localStorage.getItem("userId")
    );

const currentRole =
    localStorage.getItem("role");

const isLoggedIn =
    !!token;

const isAdmin =
    currentRole === "admin";

const params =
    new URLSearchParams(
        window.location.search
    );

const galleryId =
    params.get("gallery");

let galleryPhotos = [];

updateGalleryAuthUI();

loadPhotos();

function updateGalleryAuthUI() {

    const addButton =
        document.querySelector(
            ".new-add-photo-btn"
        );

    if (!isLoggedIn) {

        if (addButton) {

            addButton.style.display =
                "none";

        }

        return;

    }

    if (addButton) {

        addButton.style.display =
            "inline-block";

    }

}

async function loadPhotos() {

    const gallery =
        document.getElementById(
            "photoGallery"
        );

    if (!galleryId) {

        if (gallery) {

            gallery.innerHTML = `

                <p class="empty-gallery">

                    No gallery selected.

                </p>

            `;

        }

        return;

    }

    try {

        const response =
            await fetch(
                `${API}/api/gallery/${encodeURIComponent(
                    galleryId
                )}`
            );

        const data =
            await response.json();

        if (!response.ok) {

            throw new Error(
                data.message ||
                "Failed to load gallery"
            );

        }

        galleryPhotos =
            data.gallery || [];

        displayPhotos();

    } catch (error) {

        console.error(
            "LOAD GALLERY ERROR:",
            error
        );

        if (gallery) {

            gallery.innerHTML = `

                <p class="empty-gallery">

                    Unable to load gallery.

                </p>

            `;

        }

    }

}

async function addPhoto() {

    if (!isLoggedIn) {

        alert(
            "Please login first."
        );

        return;

    }

    const photoInput =
        document.getElementById(
            "photoLink"
        );

    const descriptionInput =
        document.getElementById(
            "photoDescription"
        );

    const photo =
        photoInput
            ? photoInput.value.trim()
            : "";

    const description =
        descriptionInput
            ? descriptionInput.value.trim()
            : "";

    if (
        photo === "" &&
        description === ""
    ) {

        alert(
            "Please enter a photo or description."
        );

        return;

    }

    let finalPhoto =
        photo;

    if (
        finalPhoto !== "" &&
        isDrive(finalPhoto)
    ) {

        const id =
            driveID(
                finalPhoto
            );

        if (!id) {

            alert(
                "Invalid Google Drive link."
            );

            return;

        }

        finalPhoto =
            drivePhoto(
                finalPhoto
            );

    }

    try {

        const response =
            await fetch(
                `${API}/api/gallery`,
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

                            mediaId:
                                galleryId,

                            photo:
                                finalPhoto,

                            description:
                                description

                        })

                }
            );

        const data =
            await response.json();

        if (!response.ok) {

            throw new Error(
                data.message ||
                "Failed to add gallery item"
            );

        }

        if (photoInput) {

            photoInput.value = "";

        }

        if (descriptionInput) {

            descriptionInput.value = "";

        }

        await loadPhotos();

        closePhotoModal();

    } catch (error) {

        console.error(
            "ADD GALLERY ERROR:",
            error
        );

        alert(
            error.message ||
            "Failed to add gallery item."
        );

    }

}

function displayPhotos() {

    const gallery =
        document.getElementById(
            "photoGallery"
        );

    if (!gallery) {

        return;

    }

    gallery.innerHTML = "";

    if (
        !galleryPhotos ||
        galleryPhotos.length === 0
    ) {

        gallery.innerHTML = `

            <p class="empty-gallery">

                No items yet.

            </p>

        `;

        return;

    }

    galleryPhotos.forEach(
        item => {

            let content = "";

            if (
                item.photo &&
                item.description
            ) {

                content = `

                    <img
                        loading="lazy"
                        src="${escapeHTML(
                            item.photo
                        )}"
                        alt="Gallery photo"
                        onerror="
                            this.src='https://placehold.co/600x400?text=No+Image'
                        "
                    >

                    <div class="text-card">

                        ${escapeHTML(
                            item.description
                        )}

                    </div>

                `;

            }

            else if (
                item.photo
            ) {

                content = `

                    <img
                        loading="lazy"
                        src="${escapeHTML(
                            item.photo
                        )}"
                        class="photo-only"
                        alt="Gallery photo"
                        onerror="
                            this.src='https://placehold.co/600x400?text=No+Image'
                        "
                    >

                `;

            }

            else {

                content = `

                    <div class="text-card text-only">

                        ${escapeHTML(
                            item.description
                        )}

                    </div>

                `;

            }

            let deleteButton = "";

            if (isLoggedIn) {

                if (isAdmin) {

                    deleteButton = `

                        <button
                            class="delete-gallery-btn"
                            data-id="${item.id}">

                            🗑 Delete

                        </button>

                    `;

                }

                else if (
                    Number(
                        item.user_id
                    ) === currentUserId
                ) {

                    deleteButton = `

                        <button
                            class="delete-gallery-btn"
                            data-id="${item.id}">

                            🗑 Delete

                        </button>

                    `;

                }

            }

            const card =
                document.createElement(
                    "div"
                );

            card.className =
                "card";

            if (item.photo) {

                card.classList.add(
                    "has-photo"
                );

            }

            card.innerHTML = `

                <div class="box">

                    ${content}

                </div>

                ${deleteButton}

            `;

            const deleteButtonElement =
                card.querySelector(
                    ".delete-gallery-btn"
                );

            if (
                deleteButtonElement
            ) {

                deleteButtonElement
                    .addEventListener(
                        "click",
                        function () {

                            const id =
                                Number(
                                    this.dataset.id
                                );

                            deletePhoto(
                                id
                            );

                        }
                    );

            }

            gallery.appendChild(
                card
            );

        }
    );

    updateCenterCard();

    enableDrag();

}

async function deletePhoto(id) {

    if (!isLoggedIn) {

        alert(
            "Please login first."
        );

        return;

    }

    if (
        !confirm(
            "Delete this gallery item?"
        )
    ) {

        return;

    }

    try {

        const response =
            await fetch(
                `${API}/api/gallery/${id}`,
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
                "Failed to delete gallery item"
            );

        }

        await loadPhotos();

    } catch (error) {

        console.error(
            "DELETE GALLERY ERROR:",
            error
        );

        alert(
            error.message ||
            "Failed to delete gallery item."
        );

    }

}

function isDrive(link) {

    return (
        link.includes(
            "drive.google.com"
        )
    );

}

function driveID(link) {

    try {

        let match =
            link.match(
                /\/d\/([^\/]+)/
            );

        if (match) {

            return match[1];

        }

        match =
            link.match(
                /[?&]id=([^&]+)/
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

    } catch {

        return "";

    }

}

function drivePhoto(link) {

    const id =
        driveID(
            link
        );

    if (!id) {

        return "";

    }

    return (
        `https://drive.google.com/thumbnail?id=${encodeURIComponent(
            id
        )}&sz=w1000`
    );

}

function updateCenterCard() {

    const container =
        document.getElementById(
            "photoGallery"
        );

    if (!container) {

        return;

    }

    const cards =
        document.querySelectorAll(
            "#photoGallery .card"
        );

    if (
        cards.length === 0
    ) {

        return;

    }

    const center =
        container.scrollLeft +
        container.clientWidth / 2;

    let nearest =
        null;

    let distanceMin =
        Infinity;

    cards.forEach(
        card => {

            const cardCenter =
                card.offsetLeft +
                card.offsetWidth / 2;

            const distance =
                Math.abs(
                    center -
                    cardCenter
                );

            card.classList.remove(
                "active"
            );

            if (
                distance <
                distanceMin
            ) {

                distanceMin =
                    distance;

                nearest =
                    card;

            }

        }
    );

    if (nearest) {

        nearest.classList.add(
            "active"
        );

    }

}

function enableDrag() {

    const slider =
        document.getElementById(
            "photoGallery"
        );

    if (!slider) {

        return;

    }

    let isDown =
        false;

    let startX =
        0;

    let scrollLeft =
        0;

    slider.onmousedown =
        function (event) {

            isDown =
                true;

            slider.style.cursor =
                "grabbing";

            startX =
                event.pageX -
                slider.offsetLeft;

            scrollLeft =
                slider.scrollLeft;

        };

    slider.onmouseup =
        function () {

            isDown =
                false;

            slider.style.cursor =
                "grab";

        };

    slider.onmouseleave =
        function () {

            isDown =
                false;

            slider.style.cursor =
                "grab";

        };

    slider.onmousemove =
        function (event) {

            if (!isDown) {

                return;

            }

            event.preventDefault();

            const x =
                event.pageX -
                slider.offsetLeft;

            const move =
                x -
                startX;

            slider.scrollLeft =
                scrollLeft -
                move;

            updateCenterCard();

        };

    slider.onscroll =
        function () {

            updateCenterCard();

        };

    let touchStart =
        0;

    let touchScroll =
        0;

    slider.ontouchstart =
        function (event) {

            touchStart =
                event
                    .touches[0]
                    .pageX;

            touchScroll =
                slider.scrollLeft;

        };

    slider.ontouchmove =
        function (event) {

            const move =
                event
                    .touches[0]
                    .pageX -
                touchStart;

            slider.scrollLeft =
                touchScroll -
                move;

            updateCenterCard();

        };

}

function openPhotoModal() {

    if (!isLoggedIn) {

        alert(
            "Please login first."
        );

        return;

    }

    const modal =
        document.getElementById(
            "photoModal"
        );

    if (modal) {

        modal.style.display =
            "flex";

    }

}

function closePhotoModal() {

    const modal =
        document.getElementById(
            "photoModal"
        );

    if (modal) {

        modal.style.display =
            "none";

    }

}

window.addEventListener(
    "click",
    function (event) {

        const modal =
            document.getElementById(
                "photoModal"
            );

        if (
            modal &&
            event.target === modal
        ) {

            closePhotoModal();

        }

    }
);

function escapeHTML(value) {

    return String(
        value ?? ""
    )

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