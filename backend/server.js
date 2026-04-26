import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();
const app = express();

//middlewares
app.use(cors({
  origin: [
    "http://localhost:5173",           // local frontend
    "https://aagit-2.onrender.com" // deployed frontend (replace this)
  ],
  methods: ["GET", "POST"],
  credentials: true
}));
app.use(express.json());

const PORT = process.env.PORT || 5000;

app.post("/analyze", async (req, res) => {
  try {
    const { username } = req.body;

    // ✅ Step 1: Validate input
    if (!username) {
      return res.status(400).json({
        success: false,
        message: "Username is required"
      });
    }

    // ✅ Step 2: Fetch GitHub data
    const userRes = await fetch(`https://api.github.com/users/${username}`);
    const user = await userRes.json();

    if (user.message === "Not Found") {
      return res.status(404).json({
        success: false,
        message: "GitHub user not found"
      });
    }

    // ✅ Step 3: Call Groq API
    const aiRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: [
          { role: "user", content: `Analyze this GitHub user: ${JSON.stringify(user)}` }
        ]
      })
    });

    const aiData = await aiRes.json();

    // ✅ Step 4: Check AI response
    if (!aiData.choices) {
      console.error("Groq Error:", aiData);

      return res.status(500).json({
        success: false,
        message: "AI response failed"
      });
    }

    // ✅ Step 5: Send response
    res.json({
      success: true,
      analysis: aiData.choices[0].message.content
    });

  } catch (error) {
    console.error("SERVER ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

