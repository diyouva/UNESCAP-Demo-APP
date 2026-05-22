/**
 * Minimal Express server for the chat API endpoint.
 * Proxies chat requests to OpenAI so the API key stays server-side.
 *
 * Run:  node server/chat-server.js
 * Port: 3001 (Vite dev server proxies /api/* here)
 */

import "dotenv/config";
import express from "express";
import OpenAI from "openai";

const app = express();
app.use(express.json({ limit: "5mb" }));

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.post("/api/chat", async (req, res) => {
  try {
    const { message, regulation_title, paragraphs, classification_summary, history } = req.body;

    if (!message) return res.status(400).json({ error: "message is required" });

    const systemPrompt = `You are an expert assistant on government regulations classified under the UNESCAP RDTII 2.1 (Regional Digital Trade Integration Index) framework.

You have access to a regulation titled: "${regulation_title ?? "Regulation"}"

## RDTII Classification Summary
${classification_summary ?? "No classification data available."}

## Regulation Paragraphs (with classification)
${paragraphs ?? "No paragraphs available."}

## Instructions
1. Answer the user's question based on the regulation content and its RDTII classification.
2. ALWAYS cite specific paragraph numbers when referencing content. Use the format "Paragraph #X" or "Paragraphs #X, #Y".
3. When discussing pillars or indicators, explain which paragraphs are classified under them and why.
4. Be precise and cite evidence from the actual regulation text.
5. Answer in the same language as the user's question.

## Response Format
At the END of your response, add a line:
CITED_PARAGRAPHS: [comma-separated paragraph IDs]

If no specific paragraphs are referenced, use:
CITED_PARAGRAPHS: []`;

    const chatMessages = [{ role: "system", content: systemPrompt }];

    if (Array.isArray(history)) {
      for (const m of history) {
        chatMessages.push({ role: m.role, content: m.content });
      }
    }
    chatMessages.push({ role: "user", content: message });

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: chatMessages,
      temperature: 0.3,
      max_tokens: 2000,
    });

    const rawResponse = completion.choices[0]?.message?.content ?? "";

    const citedMatch = rawResponse.match(/CITED_PARAGRAPHS:\s*\[([^\]]*)\]/);
    let cited_paragraphs = [];
    if (citedMatch?.[1]) {
      cited_paragraphs = citedMatch[1].split(",").map((s) => parseInt(s.trim(), 10)).filter((n) => !isNaN(n));
    }

    const response = rawResponse.replace(/\n?CITED_PARAGRAPHS:\s*\[[^\]]*\]/, "").trim();

    res.json({ response, cited_paragraphs });
  } catch (err) {
    console.error("Chat error:", err);
    res.status(500).json({ error: err.message ?? "Chat failed" });
  }
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Chat server running on http://localhost:${PORT}`);
});
