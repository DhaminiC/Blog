
const express = require("express");
const cors = require("cors");

require("dotenv").config();

const db = require("./db");
const authRoutes = require("./routes/auth");
const postRoutes = require("./routes/posts");
const commentRoutes = require("./routes/comments");

const app = express();


// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/comments", commentRoutes);


// Test API
app.get("/", (req, res) => {
    res.json({
        message: "MyBlog API is running!"
    });
});


// Test MySQL connection
app.get("/api/test-db", async (req, res) => {

    try {

        const [rows] = await db.query(
            "SELECT 1 AS result"
        );

        res.json({
            message: "MySQL connection successful!",
            result: rows
        });

    } catch (error) {

        console.error("Database error:", error);

        res.status(500).json({
            message: "MySQL connection failed."
        });

    }

});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {

    console.log(
        `Server running on http://localhost:${PORT}`
    );

});