// Create Post

const createPostForm = document.getElementById("createPostForm");

if (createPostForm) {

    createPostForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const title = document.getElementById("title").value.trim();
        const content = document.getElementById("content").value.trim();

        const token = localStorage.getItem("token");

        // Check login
        if (!token) {
            alert("Please login first.");
            window.location.href = "login.html";
            return;
        }

        try {

            const response = await fetch(
                "https://blog-backend-3e08.onrender.com/api/posts",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },

                    body: JSON.stringify({
                        title: title,
                        content: content
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {

                alert(data.message);

                return;
            }

            // Go back to home
            window.location.href = "index.html";

        } catch (error) {

            console.error("Create post error:", error);

            alert("Unable to connect to the server.");
        }

    });

}
// Load posts on Home page

const postsContainer = document.getElementById("postsContainer");

if (postsContainer) {

    async function loadPosts() {

        try {

            const response = await fetch(
                "https://blog-backend-3e08.onrender.com/api/posts"
            );

            const posts = await response.json();

            if (!response.ok) {

                postsContainer.innerHTML =
                    "<p>Unable to load posts.</p>";

                return;
            }


            if (posts.length === 0) {

                postsContainer.innerHTML =
                    "<p>No posts yet. Be the first to create one!</p>";

                return;
            }


            postsContainer.innerHTML = posts.map(post => {

                return `
                    <article class="post-card">

                        <h2>
                            ${post.title}
                        </h2>

                        <p class="post-author">
                            By ${post.author}
                        </p>

                        <p>
                            ${post.content}
                        </p>

                        <a href="post.html?id=${post.id}">
                            Read More
                        </a>

                    </article>
                `;

            }).join("");

        } catch (error) {

            console.error("Load posts error:", error);

            postsContainer.innerHTML =
                "<p>Unable to connect to the server.</p>";
        }
    }


    loadPosts();
}
// Load one post

const postContainer = document.getElementById("postContainer");

if (postContainer) {

    const params = new URLSearchParams(window.location.search);
    const postId = params.get("id");

    async function loadSinglePost() {

        if (!postId) {
            postContainer.innerHTML = "<p>Post ID is missing.</p>";
            return;
        }

        try {

            const response = await fetch(
                `https://blog-backend-3e08.onrender.com/api/posts/${postId}`
            );

            const post = await response.json();

            if (!response.ok) {
                postContainer.innerHTML = `<p>${post.message}</p>`;
                return;
            }

            postContainer.innerHTML = `
                <h1>${post.title}</h1>

                <div class="post-info">
                    <span>By ${post.author}</span>

                    <span>
                        ${new Date(post.created_at).toLocaleDateString()}
                    </span>
                </div>

                <div class="post-content">
                    <p>${post.content}</p>
                </div>
            `;

            // Check post owner
            const user = JSON.parse(
                localStorage.getItem("user")
            );

            const editBtn =
                document.getElementById("editPostBtn");

            const deleteBtn =
                document.getElementById("deletePostBtn");

            if (!user || user.id !== post.user_id) {

                if (editBtn) {
                    editBtn.style.display = "none";
                }

                if (deleteBtn) {
                    deleteBtn.style.display = "none";
                }

            }

        } catch (error) {

            console.error("Load post error:", error);

            postContainer.innerHTML =
                "<p>Unable to connect to the server.</p>";
        }
    }

    loadSinglePost();
}
// Comments

const commentForm = document.getElementById("commentForm");

if (commentForm) {

    const params = new URLSearchParams(window.location.search);
    const postId = params.get("id");

    commentForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const content =
            document.getElementById("comment").value.trim();

        const token = localStorage.getItem("token");

        if (!token) {
            alert("Please login to comment.");
            window.location.href = "login.html";
            return;
        }

        if (!content) {
            alert("Please write a comment.");
            return;
        }

        try {

            const response = await fetch(
                `https://blog-backend-3e08.onrender.com/api/comments/${postId}`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },

                    body: JSON.stringify({
                        content: content
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            document.getElementById("comment").value = "";

            window.location.reload();

        } catch (error) {

            console.error("Comment error:", error);

            alert("Unable to connect to the server.");
        }

    });
}
// Load comments

async function loadComments() {

    const commentsList = document.querySelector(".comments-list");

    if (!commentsList) {
        return;
    }

    const params = new URLSearchParams(window.location.search);
    const postId = params.get("id");

    if (!postId) {
        commentsList.innerHTML = "<p>Post ID is missing.</p>";
        return;
    }

    try {

        const response = await fetch(
            `https://blog-backend-3e08.onrender.com/api/comments/${postId}`
        );

        const comments = await response.json();

        console.log("Comments received:", comments);

        if (!response.ok) {

            commentsList.innerHTML =
                "<p>Unable to load comments.</p>";

            return;
        }

        if (!Array.isArray(comments) || comments.length === 0) {

            commentsList.innerHTML =
                "<p>No comments yet.</p>";

            return;
        }

        commentsList.innerHTML = comments.map(comment => {

            return `
                <div class="comment">

                    <div class="comment-header">

                        <strong>${comment.author}</strong>

                        <span>
                            ${new Date(
                                comment.created_at
                            ).toLocaleDateString()}
                        </span>

                    </div>

                    <p>
                        ${comment.content}
                    </p>

                </div>
            `;

        }).join("");

    } catch (error) {

        console.error("Load comments error:", error);

        commentsList.innerHTML =
            "<p>Unable to connect to the server.</p>";
    }
}

loadComments();
// Edit Post Link

const editPostLink = document.getElementById("editPostLink");

if (editPostLink) {

    const params = new URLSearchParams(window.location.search);
    const postId = params.get("id");

    if (postId) {
        editPostLink.href = `editpost.html?id=${postId}`;
    }
}
// Load post for editing

const editPostForm = document.getElementById("editPostForm");

if (editPostForm) {

    const params = new URLSearchParams(window.location.search);
    const postId = params.get("id");

    async function loadEditPost() {

        if (!postId) {
            alert("Post ID is missing.");
            return;
        }

        try {

            const response = await fetch(
                `https://blog-backend-3e08.onrender.com/api/posts/${postId}`
            );

            const post = await response.json();

            if (!response.ok) {
                alert(post.message);
                return;
            }

            document.getElementById("title").value = post.title;
            document.getElementById("content").value = post.content;

        } catch (error) {

            console.error("Load edit post error:", error);

            alert("Unable to connect to the server.");
        }
    }

    loadEditPost();
}
// Update Post

if (editPostForm) {

    editPostForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const params = new URLSearchParams(window.location.search);
        const postId = params.get("id");

        const title = document.getElementById("title").value.trim();
        const content = document.getElementById("content").value.trim();

        const token = localStorage.getItem("token");

        if (!token) {
            alert("Please login first.");
            window.location.href = "login.html";
            return;
        }

        try {

            const response = await fetch(
                `https://blog-backend-3e08.onrender.com/api/posts/${postId}`,
                {
                    method: "PUT",

                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },

                    body: JSON.stringify({
                        title: title,
                        content: content
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            // Go back to the updated post
            window.location.href = `post.html?id=${postId}`;

        } catch (error) {

            console.error("Update post error:", error);

            alert("Unable to connect to the server.");
        }

    });

}
// Delete Post

const deletePostBtn = document.getElementById("deletePostBtn");

if (deletePostBtn) {

    const params = new URLSearchParams(window.location.search);
    const postId = params.get("id");

    deletePostBtn.addEventListener("click", async () => {

        const confirmDelete = confirm(
            "Are you sure you want to delete this post?"
        );

        if (!confirmDelete) {
            return;
        }

        const token = localStorage.getItem("token");

        if (!token) {
            alert("Please login first.");
            window.location.href = "login.html";
            return;
        }

        try {

            const response = await fetch(
                `https://blog-backend-3e08.onrender.com/api/posts/${postId}`,
                {
                    method: "DELETE",

                    headers: {
                        "Authorization": `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            window.location.href = "index.html";

        } catch (error) {

            console.error("Delete post error:", error);

            alert("Unable to connect to the server.");
        }

    });
}
// Edit Post button

const editPostBtn = document.getElementById("editPostBtn");

if (editPostBtn) {

    const params = new URLSearchParams(window.location.search);
    const postId = params.get("id");

    if (postId) {
        editPostBtn.href = `editpost.html?id=${postId}`;
    }

}
