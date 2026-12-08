import { AiMealPlan, IMealPlanAi } from "../types/mealPlan.types";

export class GroqMealPlanAi implements IMealPlanAi {
	async generate(prompt: string): Promise<AiMealPlan> {
		const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
			},
			body: JSON.stringify({
				model: process.env.GROQ_MODEL ?? "openai/gpt-oss-120b",
				messages: [
					{
						role: "system",
						content: "You are a meal planner. Reply with valid JSON only.",
					},
					{ role: "user", content: prompt },
				],
				temperature: 0.2,
				reasoning_effort: "low", // spend less on thinking
				max_completion_tokens: 4000, // leave room for the JSON
				response_format: { type: "json_object" }, // forces valid JSON back
			}),
		});

		if (res.status === 429) {
			throw new Error(
				"The AI is busy right now. Please try again in a minute.",
			);
		}

		if (!res.ok) {
			console.error("Groq said:", await res.text());
			throw new Error(`AI request failed (${res.status}).`);
		}

		const data = await res.json();
		const text = data.choices?.[0]?.message?.content ?? "{}";
		return JSON.parse(text) as AiMealPlan;
	}
}
