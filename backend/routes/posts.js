const express = require("express");
const db = require("../db");
const authenticateToken = require("../middleware/auth");

const router = express.Router();


// GET ALL POSTS
router.get("/", async (req, res) => {
    try {

        const [posts] = await db.query(`
            SELECT
                posts.id,
                posts.title,
                posts.content,
                posts.created_at,
                posts.updated_at,
                users.name AS author
            FROM posts
            JOIN users
                ON posts.user_id = users.id
            ORDER BY posts.created_at DESC
        `);

        res.json(posts);

    } catch (error) {

        console.error("Get posts error:", error);

        res.status(500).json({
            message: "Failed to get posts."
        });
    }
});


// GET ONE POST
router.get("/:id", async (req, res) => {
    try {

        const [posts] = await db.query(`
            SELECT
                posts.id,
                posts.title,
                posts.content,
                posts.created_at,
                posts.updated_at,
                posts.user_id,
                users.name AS author
            FROM posts
            JOIN users
                ON posts.user_id = users.id
            WHERE posts.id = ?
        `, [req.params.id]);

        if (posts.length === 0) {
            return res.status(404).json({
                message: "Post not found."
            });
        }

        res.json(posts[0]);

    } catch (error) {

        console.error("Get post error:", error);

        res.status(500).json({
            message: "Failed to get post."
        });
    }
});


// CREATE POST
router.post("/", authenticateToken, async (req, res) => {
    try {

        const { title, content } = req.body;

        if (!title || !content) {
            return res.status(400).json({
                message: "Title and content are required."
            });
        }

        const [result] = await db.query(
            `INSERT INTO posts (title, content, user_id)
             VALUES (?, ?, ?)`,
            [title, content, req.user.id]
        );

        res.status(201).json({
            message: "Post created successfully.",
            postId: result.insertId
        });

    } catch (error) {

        console.error("Create post error:", error);

        res.status(500).json({
            message: "Failed to create post."
        });
    }
});



// UPDATE POST
router.put("/:id", authenticateToken, async (req, res) => {
    try {
        const { title, content } = req.body;

        const [result] = await db.query(
            `UPDATE posts
             SET title = ?, content = ?
             WHERE id = ? AND user_id = ?`,
            [title, content, req.params.id, req.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(403).json({
                message: "You are not allowed to edit this post."
            });
        }

        res.json({
            message: "Post updated successfully."
        });

    } catch (error) {
        console.error("Update post error:", error);

        res.status(500).json({
            message: "Failed to update post."
        });
    }
});

// DELETE POST
router.delete("/:id", authenticateToken, async (req, res) => {
    try {

        const [result] = await db.query(
            `DELETE FROM posts
             WHERE id = ? AND user_id = ?`,
            [req.params.id, req.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(403).json({
                message: "You are not allowed to delete this post."
            });
        }

        res.json({
            message: "Post deleted successfully."
        });

    } catch (error) {

        console.error("Delete post error:", error);

        res.status(500).json({
            message: "Failed to delete post."
        });
    }
});


module.exports = router;