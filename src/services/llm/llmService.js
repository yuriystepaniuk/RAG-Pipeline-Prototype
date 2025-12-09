/**
 * LLM Service
 * OpenAI integration for response generation
 */
import { ChatOpenAI } from "@langchain/openai";
import { PromptTemplate } from "@langchain/core/prompts";

const llm = new ChatOpenAI({
  openAIApiKey: process.env.OPENAI_API_KEY,
  modelName: process.env.LLM_MODEL || "gpt-3.5-turbo",
  temperature: parseFloat(process.env.LLM_TEMPERATURE || "0.7"),
  maxTokens: parseInt(process.env.LLM_MAX_TOKENS || "1000"),
});

const RAG_PROMPT = PromptTemplate.fromTemplate(`You are a helpful assistant that answers questions based on provided context.

Context from documents:
{context}

User question: {question}

Instructions:
1. Use ONLY information from the provided context
2. If the context doesn't contain enough information, say so honestly
3. Always cite sources (filenames) when answering
4. Be clear and concise

Answer:`);

/**
 * Generate LLM response with context
 */
export async function generateResponse(question, context) {
  const prompt = await RAG_PROMPT.format({ context, question });
  const response = await llm.invoke(prompt);
  return response.content;
}

export { llm };
