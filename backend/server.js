import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();
const app = express();

//middlewares
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

app.post("/analyze", async (req, res) => {
  const { username } = req.body;

  // 1. Get GitHub data
  const user = await fetch(`https://api.github.com/users/${username}`).then(r => r.json());

  // 2. Send to Groq
  const aiRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "llama3-8b-8192",
      messages: [
        { role: "user", content: `Analyze this GitHub user: ${JSON.stringify(user)}` }
      ]
    })
  });

  const aiData = await aiRes.json();

  res.json({
    analysis: aiData.choices[0].message.content
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

