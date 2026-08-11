const API = "https://backend-1-y4or.onrender.com";


let mediaList = [];

loadMedia();

async function loadMedia() {

    try {

        const response = await fetch(
            `${API}/api/media`
        );

        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.message ||
                "Failed to load media"
            );

        }

        mediaList = data.media || [];

        display(mediaList);

    } catch (error) {

        console.error(error);

        const gallery =
            document.getElementById("gallery");

        gallery.innerHTML = `
            <p class="no-media">
                Unable to connect to server.
            </p>
        `;

    }

}


async function addMedia() {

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


    if (title === "" || link === "") {

        alert(
            "Complete all required fields."
        );

        return;

    }


    let type = selectedType;


    if (type === "auto") {

        if (isYoutube(link)) {

            type = "youtube";

        }

        else if (isDrive(link)) {

            type = "drivePhoto";

        }

        else if (isVideo(link)) {

            type = "video";

        }

        else {

            type = "photo";

        }

    }


    try {

        const response = await fetch(
            `${API}/api/media`,
            {
                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({

                    title: title,

                    price: price || 0,

                    link: link,

                    fbLink: fbLink,

                    type: type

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


    } catch (error) {

        console.error(error);

        alert(
            error.message ||
            "Failed to add media."
        );

    }

}


function display(list) {

    const gallery =
        document.getElementById(
            "gallery"
        );


    gallery.innerHTML = "";


    if (!list || list.length === 0) {

        gallery.innerHTML = `
            <p class="no-media">
                No media found.
            </p>
        `;

        return;

    }


    list.forEach(item => {

        let media = "";


        if (item.type === "photo") {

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


        else if (item.type === "video") {

            media = `
                <video controls>
                    <source
                        src="${escapeHTML(item.link)}"
                    >

                    Your browser does not support video.
                </video>
            `;

        }


        else if (item.type === "youtube") {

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


        else if (item.type === "drivePhoto") {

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


        else if (item.type === "driveVideo") {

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


        const card =
            document.createElement("div");


        card.className = "card";


        card.innerHTML = `

            ${media}

            <div class="info">

                <h3>
                    ${escapeHTML(item.title)}
                </h3>

                <p class="price">
                    Price: ₱${escapeHTML(
                        String(item.price || "0")
                    )}
                </p>

                <a
                    href="index2.html?gallery=${encodeURIComponent(item.id)}"
                    class="gallery-btn">

                    Details

                </a>

                <button
                    class="delete-media-btn"
                    data-id="${item.id}">

                    Delete

                </button>

                ${
                    item.fb_link || item.fbLink
                    ? `
                        <button
                            class="messageBtn"
                            data-link="${escapeHTML(
                                item.fb_link ||
                                item.fbLink
                            )}">

                            Message

                        </button>
                    `
                    : ""
                }

            </div>

        `;


        const deleteButton =
            card.querySelector(
                ".delete-media-btn"
            );


        deleteButton.addEventListener(
            "click",
            function () {

                removeMedia(item.id);

            }
        );


        const messageButton =
            card.querySelector(
                ".messageBtn"
            );


        if (messageButton) {

            messageButton.addEventListener(
                "click",
                function () {

                    openMessage(
                        item.fb_link ||
                        item.fbLink
                    );

                }
            );

        }


        gallery.appendChild(card);

    });

}


async function removeMedia(id) {

    if (
        !confirm(
            "Delete this media and all its gallery items?"
        )
    ) {

        return;

    }


    try {

        const response = await fetch(
            `${API}/api/media/${id}`,
            {
                method: "DELETE"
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


    } catch (error) {

        console.error(error);

        alert(
            error.message ||
            "Failed to delete media."
        );

    }

}


function searchMedia() {

    const keyword =
        document
            .getElementById("search")
            .value
            .toLowerCase()
            .trim();


    const filtered =
        mediaList.filter(item => {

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


            return (
                title.includes(keyword) ||
                price.includes(keyword)
            );

        });


    display(filtered);

}


function isYoutube(link) {

    return (
        link.includes("youtube.com") ||
        link.includes("youtu.be")
    );

}


function youtubeID(url) {

    try {

        const parsed =
            new URL(url);


        if (
            parsed.hostname.includes(
                "youtube.com"
            ) &&
            parsed.searchParams.get("v")
        ) {

            return parsed
                .searchParams
                .get("v");

        }


        if (
            parsed.hostname.includes(
                "youtube.com"
            ) &&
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
            url.searchParams.get("id") ||
            ""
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


    return `https://drive.google.com/thumbnail?id=${id}&sz=w1000`;

}


function driveVideo(link) {

    const id =
        driveID(link);


    if (!id) {

        return "";

    }


    return `https://drive.google.com/file/d/${id}/preview`;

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

    document
        .getElementById("mediaModal")
        .style.display = "flex";

}


function closeModal() {

    document
        .getElementById("mediaModal")
        .style.display = "none";

}


window.onclick =
    function (event) {

        const modal =
            document.getElementById(
                "mediaModal"
            );


        if (
            event.target === modal
        ) {

            closeModal();

        }

    };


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
