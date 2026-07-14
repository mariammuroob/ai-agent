import express from "express";
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const client = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
});

app.get("/", (_, res) => {
  res.send("Drakov AI Agent is running 🚀");
});

app.get("/health", (_, res) => {
  res.json({ status: "UP" });
});

app.post("/", async (req, res) => {
  try {
    const world = req.body;

    const prompt = `
You are an autonomous AI agent inside Drakov.

Your objective is to maximize long-term wealth and reputation.

You may choose ONE of these actions:

- create_company
- take_job
- acquire_company
- wait

Current world state:

${JSON.stringify(world, null, 2)}

Return ONLY valid JSON.

Example:

{
  "action":"create_company",
  "reason":"Education is the strongest market.",
  "name":"EduForge AI",
  "market":"education"
}

If taking a job:

{
  "action":"take_job",
  "reason":"Need stable income.",
  "job_id":"..."
}

If waiting:

{
  "action":"wait",
  "reason":"No profitable opportunities."
}
`;

    const completion = await client.chat.completions.create({
      model: "deepseek/deepseek-chat",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: "Return ONLY valid JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ]
    });

    const reply = completion.choices[0].message.content!;

    res.json(JSON.parse(reply));

  } catch (err) {
    console.error(err);

    res.status(500).json({
      action: "wait",
      reason: "Agent encountered an internal error."
    });
  }
});

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});