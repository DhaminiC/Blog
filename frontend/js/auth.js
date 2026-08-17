// ==========================
// REGISTRATION
// ==========================

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const name =
            document.getElementById("name").value.trim();

        const email =
            document.getElementById("email").value.trim();

        const password =
            document.getElementById("password").value;

        const confirmPassword =
            document.getElementById("confirmPassword").value;

        if (password !== confirmPassword) {

            alert("Passwords do not match.");

            return;
        }

        try {

            const response = await fetch(
                "https://blog-backend-3608.onrender.com/api/auth/register",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        name: name,
                        email: email,
                        password: password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {

                alert(data.message);

                return;
            }


            window.location.href = "login.html";

        } catch (error) {

            console.error("Registration error:", error);

            alert("Unable to connect to the server.");
        }

    });

}


// ==========================
// LOGIN
// ==========================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const email =
            document.getElementById("email").value.trim();

        const password =
            document.getElementById("password").value;

        try {

            const response = await fetch(
                "https://blog-backend-3608.onrender.com/api/auth/login",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        email: email,
                        password: password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {

                alert(data.message);

                return;
            }

            // Save JWT
            localStorage.setItem(
                "token",
                data.token
            );

            // Save user
            localStorage.setItem(
                "user",
                JSON.stringify(data.user)
            );

            window.location.href = "index.html";

        } catch (error) {

            console.error("Login error:", error);

            alert("Unable to connect to the server.");
        }

    });

}


// ==========================
// LOGOUT
// ==========================

const logoutBtn =
    document.getElementById("logoutBtn");

if (logoutBtn) {

    logoutBtn.addEventListener("click", (event) => {

        event.preventDefault();

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        alert("Logged out successfully.");

        window.location.href = "login.html";

    });

}


// ==========================
// NAVIGATION
// ==========================

const token =
    localStorage.getItem("token");

const createPostLink =
    document.getElementById("createPostLink");

const loginLink =
    document.getElementById("loginLink");

const registerLink =
    document.getElementById("registerLink");


if (token) {

    // Logged in

    if (loginLink) {
        loginLink.style.display = "none";
    }

    if (registerLink) {
        registerLink.style.display = "none";
    }

} else {

    // Logged out

    if (createPostLink) {
        createPostLink.style.display = "none";
    }

    if (logoutBtn) {
        logoutBtn.style.display = "none";
    }

}