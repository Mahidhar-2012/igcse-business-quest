// One marking request to Claude: the photos and/or typed answers, the question and its numbered mark scheme in,
// a JSON reply (RESULT_SCHEMA) out. The server, not the model, turns that into a score (applyResult).
import Anthropic from '@anthropic-ai/sdk';
import { SYSTEM_PROMPT, RESULT_SCHEMA, answerText } from './shared/aiMarking.js';

export async function markWithClaude({ apiKey, model, question, typed, images }) {
  const client = new Anthropic({ apiKey, maxRetries: 2, timeout: 150_000 });
  const content = [
    ...images.map((buf) => ({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: buf.toString('base64') } })),
    { type: 'text', text: answerText(question, typed, images.length) },
  ];
  const res = await client.messages.create({
    model,
    max_tokens: 8000,
    system: SYSTEM_PROMPT,
    output_config: { format: { type: 'json_schema', schema: RESULT_SCHEMA } },
    messages: [{ role: 'user', content }],
  });
  if (res.stop_reason === 'refusal') throw new Error('the model declined to mark this answer');
  if (res.stop_reason === 'max_tokens') throw new Error('the marking reply was cut off');
  const text = res.content.find((b) => b.type === 'text')?.text;
  if (!text) throw new Error('no marking in the reply');
  return {
    result: JSON.parse(text),
    usage: { input: res.usage.input_tokens, output: res.usage.output_tokens },
  };
}
