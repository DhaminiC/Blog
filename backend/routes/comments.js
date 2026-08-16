const express = require("express");
const db = require("../db");
const authenticateToken = require("../middleware/auth");

const router = express.Router();


// GET COMMENTS FOR A POST
router.get("/:postId", async (req, res) => {

    try {

        const [comments] = await db.query(`
            SELECT
                comments.id,
                comments.content,
                comments.created_at,
                users.name AS author
            FROM comments
            JOIN users
                ON comments.user_id = users.id
            WHERE comments.post_id = ?
            ORDER BY comments.created_at ASC
        `, [req.params.postId]);

        res.json(comments);

    } catch (error) {

        console.error("Get comments error:", error);

        res.status(500).json({
            message: "Failed to get comments."
        });
    }
});

// CREATE COMMENT
router.post("/:postId", authenticateToken, async (req, res) => {

    try {

        const { content } = req.body;
        const postId = req.params.postId;

        if (!content || !content.trim()) {

            return res.status(400).json({
                message: "Comment cannot be empty."
            });
        }


        // Get the post owner
        const [posts] = await db.query(
            "SELECT user_id FROM posts WHERE id = ?",
            [postId]
        );

        if (posts.length === 0) {

            return res.status(404).json({
                message: "Post not found."
            });
        }


        // Don't allow the author to comment on their own post
        if (posts[0].user_id === req.user.id) {

            return res.status(403).json({
                message: "You cannot comment on your own post."
            });
        }


        // Create comment
        const [result] = await db.query(
            `INSERT INTO comments
             (post_id, user_id, content)
             VALUES (?, ?, ?)`,
            [
                postId,
                req.user.id,
                content.trim()
            ]
        );


        res.status(201).json({
            message: "Comment added successfully.",
            commentId: result.insertId
        });

    } catch (error) {

        console.error("Create comment error:", error);

        res.status(500).json({
            message: "Failed to add comment."
        });
    }
});
module.exports = router;