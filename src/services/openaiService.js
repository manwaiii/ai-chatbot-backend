import OpenAI from "openai";

import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

const client = new OpenAI({
  apiKey: env.openaiApiKey,
});

export async function generateChatReply(messages) {
  try {
    const completion = await client.chat.completions.create({
      model: env.openaiModel,
      messages,
      temperature: 0.7,
    });

    const reply = completion.choices?.[0]?.message?.content?.trim();
    if (!reply) {
      throw new AppError("OpenAI returned an empty response.", 502);
    }

    return reply;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    if (error?.status === 401 || error?.status === 403) {
      throw new AppError("OpenAI authentication failed. Check server configuration.", 502);
    }

    if (error?.status === 429) {
      throw new AppError("OpenAI rate limit exceeded. Please retry shortly.", 503);
    }

    throw new AppError("OpenAI request failed. Please try again later.", 502);
  }
}
