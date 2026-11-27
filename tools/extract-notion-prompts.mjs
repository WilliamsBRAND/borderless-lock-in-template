import { writeFile, mkdir } from 'node:fs/promises';

const pages = {
  'agent-a': '423a23ec-20c0-81ce-a750-d3b5b65c4fd3',
  'agent-b': '423a23ec-20c0-8175-9864-f753918e76ed',
  'agent-c': '423a23ec-20c0-81ef-8ccd-d884bb8e86ff',
  'agent-d': '423a23ec-20c0-81b8-bd0b-ddf81a449f31',
  'cv-builder': '423a23ec-20c0-8191-9152-ed3a7a9c19bc'
};

function richText(value) {
  if (Array.isArray(value)) {
    if (typeof value[0] === 'string') {
      return value[0];
    }
    return value.map(richText).join('');
  }
  if (typeof value === 'string') {
    return value;
  }
  if (value?.text?.content) {
    return value.text.content;
  }
  if (value?.t) {
    return richText(value.t);
  }
  return '';
}

function blocksOf(recordMap) {
  return Object.values(recordMap?.block ?? {})
    .map((entry) => entry.value?.value ?? entry.value)
    .filter(Boolean);
}

function titleOf(block) {
  return richText(block.properties?.title);
}

async function loadPage(pageId) {
  const response = await fetch('https://www.notion.so/api/v3/loadPageChunk', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'user-agent': 'Mozilla/5.0',
      'notion-client-version': '23.16.0',
      'x-requested-with': 'XMLHttpRequest'
    },
    body: JSON.stringify({ pageId, chunkNumber: 0, limit: 200, verticalColumns: false })
  });
  if (!response.ok) {
    throw new Error(`Notion request failed with ${response.status}`);
  }
  return response.json();
}

function longestCode(blocks) {
  return blocks
    .filter((block) => block.type === 'code' && block.alive)
    .map((block) => titleOf(block))
    .sort((a, b) => b.length - a.length)[0];
}

await mkdir('prompts', { recursive: true });

for (const [slug, pageId] of Object.entries(pages)) {
  let recordMap = (await loadPage(pageId)).recordMap;
  let prompt = longestCode(blocksOf(recordMap));

  if (!prompt) {
    const container = blocksOf(recordMap).find(
      (block) => block.type === 'sub_header' && /prompt|copy and paste/i.test(titleOf(block))
    );
    if (container) {
      recordMap = (await loadPage(container.id)).recordMap;
      prompt = longestCode(blocksOf(recordMap));
    }
  }

  if (!prompt) {
    throw new Error(`No prompt found for ${slug}`);
  }

  await writeFile(`prompts/${slug}.md`, `${prompt}\n`);
  console.log(`${slug}: ${prompt.length} characters`);
}
