import express, { response } from "express";
import Redis from "ioredis";


const app = express();
app.use(express.json());

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379")

app.post("/post/:id/view", async (req, res) => {
    try {
        const count = await redis.incr(`post:${req.params.id}:count`);
        res.json({
            success: true,
            views: count,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Something went wrong" });
    }
});

app.get("/post/:id/view", async (req, res) => {
    try {
        const count = await redis.get(`post:${req.params.id}:count`);
        res.json({
            success: true,
            views: count,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Something went wrong" });
    }
})

app.post("/leaderboard/score", async (req, res) => {
    const { userId, score } = req.body;

    const newScore = await redis.zincrby(
        "leaderboard",
        score,
        userId
    );

    res.json({
        success: true,
        userId,
        score: newScore,
    });
});


app.get("/leaderboard", async (req, res) => {
    const topTen = await redis.zrevrange("leaderboard", 0, 9, "WITHSCORES");
    res.json({ topTen });
});


app.get("/leaderboard/:userId/rank", async (req, res) => {
    const { userId } = req.params;
    const rank = await redis.zrevrank("leaderboard", userId);
    res.json({ userId, rank: rank !== null ? rank + 1 : null });
})


app.listen(3000, () => {
    console.log(`server is running on http://localhost:3000`)
})