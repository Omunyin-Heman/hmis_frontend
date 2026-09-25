import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const body = await req.json();
  const { symptoms } = body;

  const prompt = `
You are a clinical assistant.

Patient symptoms:
${symptoms}

Provide:
1. Possible diagnoses
2. Severity (low, moderate, high)
3. Recommended next steps
`;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-4.1-mini",
      messages: [
        { role: "system", content: "You are a safe medical assistant." },
        { role: "user", content: prompt },
      ],
      temperature: 0.3,
    }),
  });

  const data = await response.json();

  return NextResponse.json({
    result: data.choices?.[0]?.message?.content || "No response",
  });
}