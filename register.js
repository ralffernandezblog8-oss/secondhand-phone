const API =
    "https://backend-1-y4or.onrender.com";


async function register() {

    const username =
        document
            .getElementById("username")
            .value
            .trim();


    const email =
        document
            .getElementById("email")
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
        email === "" ||
        password === ""
    ) {

        message.textContent =
            "Please complete all fields.";

        return;

    }


    if (password.length < 6) {

        message.textContent =
            "Password must be at least 6 characters.";

        return;

    }


    try {

        const response =
            await fetch(
                `${API}/api/auth/register`,
                {

                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({

                        username: username,

                        email: email,

                        password: password

                    })

                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.message ||
                "Registration failed."
            );

        }


        message.textContent =
            "Registration successful!";


        document
            .getElementById("username")
            .value = "";


        document
            .getElementById("email")
            .value = "";


        document
            .getElementById("password")
            .value = "";


        setTimeout(() => {

            window.location.href =
                "login.html";

        }, 1000);


    } catch (error) {

        console.error(
            "REGISTER ERROR:",
            error
        );


        message.textContent =
            error.message ||
            "Unable to register.";

    }

}