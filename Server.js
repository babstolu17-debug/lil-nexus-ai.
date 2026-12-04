
const express = require("express");
const cors = require("cors");
const OpenAI = require("openai");

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

const PORT = process.env.PORT || 3000;

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.get("/", (req, res) => {
  res.json({
    status: "online",
    service: "LIL NEXUS AI",
    message: "AI backend is running."
  });
});

app.post("/api/chat", async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        error: "Enter a message first."
      });
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({
        error: "AI service is not configured."
      });
    }

    const safeHistory = Array.isArray(history)
      ? history.slice(-10).filter(item =>
          item &&
          ["user", "assistant"].includes(item.role) &&
          typeof item.content === "string"
        )
      : [];

    const response = await client.responses.create({
      model: "gpt-4.1-mini",
      instructions:
        "You are LIL NEXUS AI, a helpful assistant. Explain cybersecurity defensively and provide safe, authorized learning guidance.",
      input: [
        ...safeHistory,
        { role: "user", content: message.trim() }
      ]
    });

    res.json({
      reply: response.output_text || "No response was returned."
    });
  } catch (error) {
    console.error("AI error:", error.message);
    res.status(500).json({
      error: "The AI service encountered an error."
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`LIL NEXUS AI running on port ${PORT}`);
});
      
