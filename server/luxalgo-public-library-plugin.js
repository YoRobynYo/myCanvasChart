import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const MCP_URL = new URL('https://mcp.luxalgo.com/mcp');
const MAX_BODY_BYTES = 8_192;
const MAX_QUESTION_LENGTH = 500;
const SEARCH_CONTEXT = 'Searching public trading concepts and indicator resources to support an educational explanation of a chart-analysis term.';
const CONCEPT_CONTEXT = 'Retrieving a public concept explanation to provide an educational reference for a trading chart-analysis term.';

function sendJson(response, status, body) {
  response.statusCode = status;
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.setHeader('Cache-Control', 'no-store');
  response.end(JSON.stringify(body));
}

async function readJsonBody(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) {
      const error = new Error('Request body too large');
      error.statusCode = 413;
      throw error;
    }
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    const error = new Error('Invalid JSON body');
    error.statusCode = 400;
    throw error;
  }
}

function withTimeout(promise, milliseconds = 20_000) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('LuxAlgo MCP request timed out')), milliseconds);
    }),
  ]).finally(() => clearTimeout(timer));
}

async function withLuxAlgoClient(callback) {
  const client = new Client({ name: 'velanta-public-library', version: '0.1.0' }, { capabilities: {} });
  const transport = new StreamableHTTPClientTransport(MCP_URL);
  try {
    await withTimeout(client.connect(transport));
    return await callback(client);
  } finally {
    await client.close().catch(() => {});
  }
}

function parseToolJson(result) {
  if (result?.isError) throw new Error('LuxAlgo Library tool reported an error');
  const text = result?.content?.find((item) => item.type === 'text')?.text;
  if (!text) throw new Error('LuxAlgo Library returned an empty response');
  try {
    return JSON.parse(text);
  } catch {
    throw new Error('LuxAlgo Library returned an unreadable response');
  }
}

function safeLibraryUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'www.luxalgo.com' ? url.href : undefined;
  } catch {
    return undefined;
  }
}

function cleanText(value, maxLength = 700) {
  return String(value ?? '')
    .replace(/\[([^\]]+)\]\(https?:\/\/[^)]+\)/g, '$1')
    .replace(/[`*_>#]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function extractDefinition(markdown) {
  const lines = String(markdown ?? '').split(/\r?\n/);
  const headingIndex = lines.findIndex((line) => /^##\s+What is\b/i.test(line));
  if (headingIndex < 0) return '';

  const firstParagraph = [];
  for (const line of lines.slice(headingIndex + 1)) {
    const trimmed = line.trim();
    if (/^##\s/.test(trimmed)) break;
    if (!trimmed) {
      if (firstParagraph.length > 0) break;
      continue;
    }
    firstParagraph.push(trimmed);
  }
  return cleanText(firstParagraph.join(' '), 900);
}

function mapMatch(item) {
  const url = safeLibraryUrl(item?.url);
  if (!url || typeof item?.name !== 'string') return null;
  return {
    kind: item.kind === 'concept' ? 'concept' : 'indicator',
    name: cleanText(item.name, 160),
    family: cleanText(item.family, 80),
    description: cleanText(item.description, 550),
    url,
  };
}

function simplifySearchQuery(question) {
  const simplified = question
    .replace(/\b(?:please|can|could|you|explain|describe|define|tell|me|what|is|are|how|does|do|work|works|the|a|an|for|about|of)\b/gi, ' ')
    .replace(/[?!.,;:]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return simplified.length >= 2 ? simplified : question;
}

async function getPublicTools(client) {
  const { tools = [] } = await withTimeout(client.listTools());
  return new Set(tools.map((tool) => tool.name));
}

async function getStatus() {
  return withLuxAlgoClient(async (client) => {
    const toolNames = await getPublicTools(client);
    const libraryReady = toolNames.has('library_search') && toolNames.has('library_get_concept');
    return {
      connected: libraryReady,
      provider: 'LuxAlgo public Library via MCP',
      capabilities: { librarySearch: toolNames.has('library_search'), conceptLookup: toolNames.has('library_get_concept') },
      quant: { invoked: false },
      chartContextSent: false,
      note: 'Only public read-only Library tools are used. Quant and chart-control tools are not called.',
    };
  });
}

async function searchLibrary(question) {
  return withLuxAlgoClient(async (client) => {
    const tools = await getPublicTools(client);
    if (!tools.has('library_search')) throw new Error('LuxAlgo public Library search is unavailable');

    const callSearch = async (query) => parseToolJson(await withTimeout(client.callTool({
      name: 'library_search',
      arguments: { query, context: SEARCH_CONTEXT },
    })));
    let queryUsed = question;
    let searchData = await callSearch(question);
    let rawResults = Array.isArray(searchData.results) ? searchData.results : [];
    const simplifiedQuery = simplifySearchQuery(question);
    if (rawResults.length === 0 && simplifiedQuery.toLowerCase() !== question.toLowerCase()) {
      searchData = await callSearch(simplifiedQuery);
      rawResults = Array.isArray(searchData.results) ? searchData.results : [];
      if (rawResults.length > 0) queryUsed = simplifiedQuery;
    }
    const matches = rawResults.map(mapMatch).filter(Boolean).slice(0, 5);
    const conceptMatch = rawResults.find((item) => item?.kind === 'concept' && typeof item.slug === 'string');

    let concept = null;
    if (conceptMatch && tools.has('library_get_concept')) {
      try {
        const rawConcept = await withTimeout(client.callTool({
          name: 'library_get_concept',
          arguments: { slug: conceptMatch.slug, context: CONCEPT_CONTEXT },
        }));
        const conceptData = parseToolJson(rawConcept);
        const url = safeLibraryUrl(conceptData.url);
        concept = {
          name: cleanText(conceptData.name || conceptMatch.name, 160),
          family: cleanText(conceptData.family || conceptMatch.family, 80),
          summary: extractDefinition(conceptData.content_markdown),
          url: url || safeLibraryUrl(conceptMatch.url),
        };
      } catch {
        // A direct search match is still useful if the optional detail call fails.
      }
    }

    return {
      source: 'LuxAlgo public Library via official MCP',
      mode: 'reference-lookup-only',
      query: question,
      queryUsed,
      concept,
      matches,
      chartContextSent: false,
      notice: 'This is source material from the LuxAlgo Library, not AI-generated chart analysis. No TradeCanvas chart data was sent.',
    };
  });
}

export function luxalgoPublicLibraryPlugin() {
  return {
    name: 'velanta-luxalgo-public-library',
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        let pathname;
        try {
          pathname = new URL(request.url || '/', 'http://localhost').pathname;
        } catch {
          return next();
        }

        if (pathname !== '/api/luxalgo/status' && pathname !== '/api/luxalgo/reference') return next();
        if (pathname === '/api/luxalgo/status' && request.method !== 'GET') {
          response.setHeader('Allow', 'GET');
          return sendJson(response, 405, { error: 'Method not allowed' });
        }
        if (pathname === '/api/luxalgo/reference' && request.method !== 'POST') {
          response.setHeader('Allow', 'POST');
          return sendJson(response, 405, { error: 'Method not allowed' });
        }

        try {
          if (pathname === '/api/luxalgo/status') {
            return sendJson(response, 200, await getStatus());
          }
          const body = await readJsonBody(request);
          const question = typeof body?.question === 'string' ? body.question.trim() : '';
          if (!question) return sendJson(response, 400, { error: 'Enter a question to search the LuxAlgo Library.' });
          if (question.length > MAX_QUESTION_LENGTH) {
            return sendJson(response, 413, { error: `Questions must be ${MAX_QUESTION_LENGTH} characters or fewer for this reference lookup.` });
          }
          return sendJson(response, 200, await searchLibrary(question));
        } catch (error) {
          const status = Number.isInteger(error?.statusCode) ? error.statusCode : 502;
          return sendJson(response, status, {
            error: status === 400 || status === 413
              ? error.message
              : 'LuxAlgo Library is temporarily unavailable. Your charts were not changed.',
          });
        }
      });
    },
  };
}
