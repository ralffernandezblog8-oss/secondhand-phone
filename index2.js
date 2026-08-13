const API =
    "https://backend-1-y4or.onrender.com";


/* =========================================================
   AUTHENTICATION
========================================================= */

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


/* =========================================================
   GET MEDIA / GALLERY ID
========================================================= */

const params =
    new URLSearchParams(
        window.location.search
    );


const galleryId =
    params.get("gallery");


/* =========================================================
   GALLERY DATA
========================================================= */

let galleryPhotos = [];


/* =========================================================
   START
========================================================= */

updateGalleryAuthUI();

loadPhotos();


/* =========================================================
   AUTH UI
========================================================= */

function updateGalleryAuthUI() {

    const addButton =
        document.querySelector(
            ".new-add-photo-btn"
        );


    /*
     * GUEST
     */

    if (!isLoggedIn) {

        if (addButton) {

            addButton.style.display =
                "none";

        }

        return;

    }


    /*
     * LOGGED IN
     */

    if (addButton) {

        addButton.style.display =
            "inline-block";

    }

}


/* =========================================================
   LOAD GALLERY
========================================================= */

async function loadPhotos() {

    const gallery =
        document.getElementById(
            "photoGallery"
        );


    /*
     * No gallery ID
     */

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


/* =========================================================
   ADD GALLERY ITEM
========================================================= */

async function addPhoto() {

    /*
     * Must login
     */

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


    /*
     * Validation
     */

    if (
        photo === "" &&
        description === ""
    ) {

        alert(
            "Please enter a photo or description."
        );

        return;

    }


    /*
     * Convert Google Drive
     * URL to thumbnail
     */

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


    /*
     * Add to database
     */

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


        /*
         * Clear fields
         */

        if (photoInput) {

            photoInput.value = "";

        }


        if (descriptionInput) {

            descriptionInput.value = "";

        }


        /*
         * Reload gallery
         */

        await loadPhotos();


        /*
         * Close modal
         */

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


/* =========================================================
   DISPLAY PHOTOS
========================================================= */

function displayPhotos() {

    const gallery =
        document.getElementById(
            "photoGallery"
        );


    if (!gallery) {

        return;

    }


    gallery.innerHTML = "";


    /*
     * No items
     */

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


    /*
     * Loop
     */

    galleryPhotos.forEach(
        item => {

            let content = "";


            /* =================================================
               PHOTO + DESCRIPTION
            ================================================= */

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


            /* =================================================
               PHOTO ONLY
            ================================================= */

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


            /* =================================================
               DESCRIPTION ONLY
            ================================================= */

            else {

                content = `

                    <div class="text-card text-only">

                        ${escapeHTML(
                            item.description
                        )}

                    </div>

                `;

            }


            /* =================================================
               DELETE BUTTON
            ================================================= */

            let deleteButton = "";


            if (isLoggedIn) {

                /*
                 * ADMIN
                 */

                if (isAdmin) {

                    deleteButton = `

                        <button
                            class="delete-gallery-btn"
                            data-id="${item.id}">

                            🗑 Delete

                        </button>

                    `;

                }


                /*
                 * NORMAL USER
                 */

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


            /* =================================================
               CREATE CARD
            ================================================= */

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


            /* =================================================
               DELETE EVENT
            ================================================= */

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


    /*
     * Center card
     */

    updateCenterCard();


    /*
     * Enable mouse/touch drag
     */

    enableDrag();

}


/* =========================================================
   DELETE GALLERY ITEM
========================================================= */

async function deletePhoto(id) {

    /*
     * Must login
     */

    if (!isLoggedIn) {

        alert(
            "Please login first."
        );

        return;

    }


    /*
     * Confirmation
     */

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


        /*
         * Reload
         */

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


/* =========================================================
   GOOGLE DRIVE
========================================================= */

function isDrive(link) {

    return (
        link.includes(
            "drive.google.com"
        )
    );

}


/* =========================================================
   GOOGLE DRIVE ID
========================================================= */

function driveID(link) {

    try {

        /*
         * /file/d/FILE_ID/
         */

        let match =
            link.match(
                /\/d\/([^\/]+)/
            );


        if (match) {

            return match[1];

        }


        /*
         * ?id=FILE_ID
         */

        match =
            link.match(
                /[?&]id=([^&]+)/
            );


        if (match) {

            return match[1];

        }


        /*
         * URLSearchParams fallback
         */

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


/* =========================================================
   GOOGLE DRIVE PHOTO URL
========================================================= */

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


/* =========================================================
   CENTER CARD
========================================================= */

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


/* =========================================================
   DRAG / TOUCH SLIDER
========================================================= */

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


    /*
     * MOUSE DOWN
     */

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


    /*
     * MOUSE UP
     */

    slider.onmouseup =
        function () {

            isDown =
                false;


            slider.style.cursor =
                "grab";

        };


    /*
     * MOUSE LEAVE
     */

    slider.onmouseleave =
        function () {

            isDown =
                false;


            slider.style.cursor =
                "grab";

        };


    /*
     * MOUSE MOVE
     */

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


    /*
     * SCROLL
     */

    slider.onscroll =
        function () {

            updateCenterCard();

        };


    /*
     * TOUCH
     */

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


/* =========================================================
   OPEN PHOTO MODAL
========================================================= */

function openPhotoModal() {

    /*
     * Must login
     */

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


/* =========================================================
   CLOSE PHOTO MODAL
========================================================= */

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


/* =========================================================
   CLICK OUTSIDE MODAL
========================================================= */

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


/* =========================================================
   ESCAPE HTML
========================================================= */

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