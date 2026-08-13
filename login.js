const API =
    "https://backend-1-y4or.onrender.com";


async function login() {

    const username =
        document
            .getElementById("username")
            .value
            .trim();

    const password =
        document
            .getElementById("password")
            .value
            .trim();

    const message =
        document.getElementById("message");


    if (
        username === "" ||
        password === ""
    ) {

        message.textContent =
            "Please enter username and password.";

        return;

    }


    try {

        const response =
            await fetch(
                `${API}/api/auth/login`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({

                        username: username,

                        password: password

                    })

                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.message ||
                "Login failed."
            );

        }


        if (!data.token) {

            throw new Error(
                "Token was not received."
            );

        }


        /*
         * Save JWT token
         */

        localStorage.setItem(
            "token",
            data.token
        );


        /*
         * Save user information
         */

        if (data.user) {

            localStorage.setItem(
                "userId",
                String(data.user.id)
            );

            localStorage.setItem(
                "username",
                data.user.username
            );

            localStorage.setItem(
                "role",
                data.user.role
            );

        }


        /*
         * Go to main page
         */

        window.location.href =
            "index.html";


    } catch (error) {

        console.error(
            "LOGIN ERROR:",
            error
        );


        message.textContent =
            error.message ||
            "Login failed.";

    }

}