import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  pruneMessages,
  safeValidateUIMessages,
  stepCountIs,
  streamText,
  tool,
  toUIMessageStream,
  type InferToolOutput,
} from 'ai';
import { z } from 'zod';
import { appName, askAiEnabled } from '@/lib/shared';
import { blogSource, source } from '@/lib/source';
import { allTracks, isOpen, type Track } from '@/lib/tracks';
import { Document, type DocumentData } from 'flexsearch';
import type { ChatUIMessage, SearchTool } from '@/components/ai/search';

interface CustomDocument extends DocumentData {
  url: string;
  title: string;
  description: string;
  content: string;
}

/** Change it with OPENROUTER_MODEL. */
const DEFAULT_MODEL = 'anthropic/claude-haiku-5.5';
const MAX_STEPS = 5;
const MAX_OUTPUT_TOKENS = 2_000;
/** A result holds a whole page, about 3,000 tokens. */
const MAX_SEARCH_RESULTS = 5;
/** Text of the conversation, without earlier search results. */
const MAX_CONVERSATION_LENGTH = 60_000;

const searchServer = createSearchServer();

async function createSearchServer() {
  const search = new Document<CustomDocument>({
    document: {
      id: 'url',
      index: ['title', 'description', 'content'],
      store: true,
    },
  });

  const docs = await chunkedAll(
    [...source.getPages(), ...blogSource.getPages()].map(async (page) => {
      if (!('getText' in page.data)) return null;

      return {
        title: page.data.title,
        description: page.data.description,
        url: page.url,
        content: await page.data.getText('processed'),
      } as CustomDocument;
    }),
  );

  for (const doc of docs) {
    if (doc) search.add(doc);
  }

  return search;
}

async function chunkedAll<O>(promises: Promise<O>[]): Promise<O[]> {
  const SIZE = 50;
  const out: O[] = [];
  for (let i = 0; i < promises.length; i += SIZE) {
    out.push(...(await Promise.all(promises.slice(i, i + SIZE))));
  }
  return out;
}

const openrouter = createOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY,
});

const listTracks = (tracks: Track[]) => tracks.map((track) => track.title).join(', ');

/** System prompt, you can update it to provide more specific information */
const systemPrompt = [
  `You are an AI assistant for ${appName}, a Vietnamese site that teaches software engineering in separate tracks, with a blog.`,
  `Tracks with lessons: ${listTracks(allTracks.filter(isOpen))}. Tracks still being written, without lessons: ${listTracks(allTracks.filter((track) => !isOpen(track)))}.`,
  'Answer in the language of the question. Keep technical terms in English. Do not use emoji.',
  'Use the `search` tool to retrieve relevant docs context before answering when needed.',
  'A user message may begin with [Client Context], the page they are reading. For questions about "this page", search its title.',
  'The `search` tool returns raw JSON results from documentation. Use those results to ground your answer and cite sources as markdown links using the document `url` field when available.',
  'If you cannot find the answer in search results, say you do not know and suggest a better search query.',
].join('\n');

export async function POST(req: Request) {
  if (!askAiEnabled) return new Response('Hỏi AI đang tạm khóa.', { status: 503 });
  if (!process.env.OPENROUTER_API_KEY) return new Response('Ask AI chưa được cấu hình.', { status: 503 });

  const body: unknown = await req.json().catch(() => null);
  const validated = await safeValidateUIMessages<ChatUIMessage>({
    messages: body && typeof body === 'object' && 'messages' in body ? body.messages : null,
  });
  if (!validated.success) return new Response('Nội dung gửi lên không hợp lệ.', { status: 400 });

  // The browser sends the whole conversation back, with every page that was found.
  const messages = pruneMessages({
    messages: await convertToModelMessages<ChatUIMessage>(validated.data, {
      ignoreIncompleteToolCalls: true,
      convertDataPart(part) {
        if (part.type === 'data-client')
          return {
            type: 'text',
            text: `[Client Context: ${JSON.stringify(part.data)}]`,
          };
      },
    }),
    toolCalls: 'before-last-message',
  });
  if (JSON.stringify(messages).length > MAX_CONVERSATION_LENGTH)
    return new Response('Cuộc trò chuyện đã quá dài. Hãy tạo cuộc trò chuyện mới.', { status: 413 });

  const result = streamText({
    model: openrouter.chat(process.env.OPENROUTER_MODEL ?? DEFAULT_MODEL),
    stopWhen: stepCountIs(MAX_STEPS),
    maxOutputTokens: MAX_OUTPUT_TOKENS,
    abortSignal: req.signal,
    tools: {
      search: searchTool,
    },
    instructions: systemPrompt,
    messages,
    toolChoice: 'auto',
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  });
}

const searchTool = tool({
  description: 'Search the lessons and blog posts and return raw JSON results.',
  inputSchema: z.object({
    query: z.string(),
    limit: z.number().int().min(1).max(MAX_SEARCH_RESULTS).default(MAX_SEARCH_RESULTS),
  }),
  async execute({ query, limit }): Promise<InferToolOutput<SearchTool>> {
    const search = await searchServer;
    // `suggest` also finds pages that miss some words of the query
    const results = await search.searchAsync(query, { limit, merge: true, enrich: true, suggest: true });
    // FlexSearch applies the limit to each field, not to the merged list
    return results.slice(0, limit);
  },
}) satisfies SearchTool;
