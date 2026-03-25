require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const Anthropic = require("@anthropic-ai/sdk");
 
// ─── Anthropic client ────────────────────────────────────────────────────────
const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY, // set in backend/.env
});
 
// ─── Reusable Claude helper ───────────────────────────────────────────────────
/**
 * callClaude(prompt, systemPrompt?)
 * Sends a user prompt to Claude and returns the text response.
 *
 * @param {string} prompt        - The user message to send.
 * @param {string} [systemPrompt] - Optional system-level instruction.
 * @returns {Promise<string>}    - The assistant's reply as plain text.
 */
async function callClaude(prompt, systemPrompt = "") {
  const params = {
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 1024,
    messages: [{ role: "user", content: prompt }],
  };
 
  if (systemPrompt) {
    params.system = systemPrompt;
  }
 
  const message = await client.messages.create(params);
  return message.content[0].text;
}
 
// ─── Express setup ────────────────────────────────────────────────────────────
const app = express();
const PORT = process.env.PORT || 3000;
 
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "..")));
 
// ─── Level descriptions ───────────────────────────────────────────────────────
const LEVEL_DESCRIPTIONS = {
  beginner:
    "a complete beginner with no prior knowledge. Use very simple language, everyday analogies, and avoid jargon. Explain every term you use.",
  intermediate:
    "someone with basic knowledge who understands foundational concepts. Use some technical terms but always briefly explain them. Include practical examples.",
  advanced:
    "an advanced learner who is comfortable with technical depth. Use precise terminology, dive into nuances, edge cases, and deeper theory.",
  expert:
    "an expert or professional. Be highly technical, reference advanced theory, industry practices, and assume deep familiarity with related concepts.",
};
 
// ─── Routes ───────────────────────────────────────────────────────────────────
app.post("/api/study", async (req, res) => {
  const { topic, level, mode } = req.body;
 
  if (!topic || !topic.trim()) {
    return res.status(400).json({ error: "Topic is required." });
  }
 
  const levelDesc = LEVEL_DESCRIPTIONS[level] || LEVEL_DESCRIPTIONS.beginner;
 
  const modePrompts = {
    explain:   `Explain the topic "${topic}" clearly and thoroughly. Tailor your explanation for ${levelDesc}`,
    quiz:      `Create a short quiz (4-5 questions) about "${topic}" for ${levelDesc} Include the answers at the end.`,
    summarize: `Give a concise, well-structured summary of "${topic}" for ${levelDesc} Use bullet points where appropriate.`,
    examples:  `Provide 3-4 practical, real-world examples that illustrate "${topic}" for ${levelDesc} Make each example memorable and easy to connect with.`,
  };
 
  const systemPrompt =
    `You are an adaptive AI study buddy. Your goal is to help the user genuinely understand topics. ` +
    `Be encouraging, clear, and always match your language complexity to the user's level. ` +
    `Format your response using markdown — use headings, bullet points, bold for key terms, and code blocks if relevant. ` +
    `Always end with one thought-provoking question to deepen understanding.`;
 
  const userPrompt = modePrompts[mode] || modePrompts.explain;
 
  try {
    // callClaude is the single entry-point for all Claude API calls in this app
    const responseText = await callClaude(userPrompt, systemPrompt);
    res.json({ response: responseText });
  } catch (err) {
    console.error("Anthropic API error:", err);
    res.status(500).json({ error: "Failed to get AI response. Check your API key and try again." });
  }
});
 
 
// ─── /generate route ─────────────────────────────────────────────────────────
app.post("/generate", async (req, res) => {
  const { topic, level } = req.body;
 
  if (!topic || !topic.trim()) {
    return res.status(400).json({ error: "Topic is required." });
  }
 
  const levelDesc = LEVEL_DESCRIPTIONS[level] || LEVEL_DESCRIPTIONS.beginner;
 
  const prompt =
    `You are an adaptive AI study buddy. A student who is ${levelDesc} wants to learn about "${topic}".\n\n` +
    `Please respond in three clearly labelled sections:\n\n` +
    `## Explanation\n` +
    `Explain "${topic}" in a way that suits their level. Be clear and concise.\n\n` +
    `## Example\n` +
    `Give exactly one practical, real-world example that illustrates "${topic}".\n\n` +
    `## Quiz Question\n` +
    `Write exactly one quiz question about "${topic}" at their level, then provide the answer below it.`;
 
  try {
    const response = await callClaude(prompt);
    res.json({ response });
  } catch (err) {
    console.error("Anthropic API error:", err);
    res.status(500).json({ error: "Failed to get AI response. Check your API key and try again." });
  }
});
 // ─── /generate route ─────────────────────────────────────────────────────────
app.post("/generate", async (req, res) => {
  const { topic, level } = req.body;

  if (!topic || !topic.trim()) {
    return res.status(400).json({ error: "Topic is required." });
  }

  const levelDesc = LEVEL_DESCRIPTIONS[level] || LEVEL_DESCRIPTIONS.beginner;

  const prompt =
    `You are an adaptive AI study buddy. A student who is ${levelDesc} wants to learn about "${topic}".\n\n` +
    `Please respond in three clearly labelled sections:\n\n` +
    `## Explanation\n` +
    `Explain "${topic}" in a way that suits their level. Be clear and concise.\n\n` +
    `## Example\n` +
    `Give exactly one practical, real-world example that illustrates "${topic}".\n\n` +
    `## Quiz Question\n` +
    `Write exactly one quiz question about "${topic}" at their level, then provide the answer below it.`;

  try {
    const response = await callClaude(prompt);
    res.json({ response });
  } catch (err) {
    console.error("Anthropic API error:", err);
    res.status(500).json({ error: "Failed to get AI response. Check your API key and try again." });
  }
});
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../index.html"));
});
 
app.listen(PORT, () => {
  console.log(`Study Buddy running at http://localhost:${PORT}`);
});
 