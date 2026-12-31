// Parses the small set of text formatting WhatsApp itself renders.
// Markers WhatsApp does not support (double markers, headings, tables, markdown links) stay literal.
const MAX_DEPTH = 8;
const URL_PATTERN = /^(?:https?:\/\/[^\s<>"']+|www\.[^\s<>"']+)/i;
const MENTION_PATTERN = /^@(\d{5,20})/;
const TRAILING_PUNCTUATION = /[.,;:!?)\]}]+$/u;

function pushText(nodes, value) {
  if (!value) return;
  const last = nodes[nodes.length - 1];
  if (last && last.type === 'text') last.value += value;
  else nodes.push({ type: 'text', value });
}

function findInlineClose(text, marker, start) {
  for (let i = start; i < text.length; i += 1) {
    if (text[i] !== marker) continue;
    if (/\s/.test(text[i - 1])) continue;
    if (text[i + 1] === marker) continue;
    return i;
  }
  return -1;
}

function parseInline(text, depth = 0) {
  const input = String(text ?? '');
  const nodes = [];
  let i = 0;
  while (i < input.length) {
    const ch = input[i];
    if (ch === '`') {
      if (input.startsWith('```', i)) {
        const end = input.indexOf('```', i + 3);
        if (end > i + 3) {
          nodes.push({ type: 'mono', value: input.slice(i + 3, end) });
          i = end + 3;
          continue;
        }
      }
      const end = input.indexOf('`', i + 1);
      if (end > i + 1) {
        nodes.push({ type: 'code', value: input.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
      pushText(nodes, '`');
      i += 1;
      continue;
    }
    if (ch === 'h' || ch === 'H' || ch === 'w' || ch === 'W') {
      const match = URL_PATTERN.exec(input.slice(i));
      if (match) {
        const raw = match[0];
        const value = raw.replace(TRAILING_PUNCTUATION, '');
        if (value) {
          nodes.push({
            type: 'url',
            value,
            href: /^www\./i.test(value) ? `https://${value}` : value,
          });
          pushText(nodes, raw.slice(value.length));
          i += raw.length;
          continue;
        }
      }
    }
    if (ch === '@') {
      const match = MENTION_PATTERN.exec(input.slice(i));
      if (match) {
        nodes.push({ type: 'mention', digits: match[1] });
        i += match[0].length;
        continue;
      }
    }
    if ((ch === '*' || ch === '_' || ch === '~') && depth < MAX_DEPTH) {
      const next = input[i + 1];
      if (next !== undefined && !/\s/.test(next) && next !== ch && (i === 0 || input[i - 1] !== ch)) {
        const end = findInlineClose(input, ch, i + 2);
        if (end !== -1) {
          const type = ch === '*' ? 'strong' : ch === '_' ? 'em' : 'strike';
          nodes.push({ type, children: parseInline(input.slice(i + 1, end), depth + 1) });
          i = end + 1;
          continue;
        }
      }
    }
    pushText(nodes, ch);
    i += 1;
  }
  return nodes;
}

export function parseWhatsappLine(text) {
  return parseInline(text);
}

export function parseWhatsappMessage(text) {
  const lines = String(text ?? '').replace(/\r\n?/g, '\n').split('\n');
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const bullet = /^[ \t]*[-*][ \t]+(.*)$/.exec(lines[i]);
    if (bullet) {
      const items = [];
      while (i < lines.length) {
        const match = /^[ \t]*[-*][ \t]+(.*)$/.exec(lines[i]);
        if (!match) break;
        items.push(parseInline(match[1]));
        i += 1;
      }
      blocks.push({ type: 'bullets', items });
      continue;
    }
    const numbered = /^[ \t]*(\d{1,4})\.[ \t]+(.*)$/.exec(lines[i]);
    if (numbered) {
      const items = [];
      while (i < lines.length) {
        const match = /^[ \t]*(\d{1,4})\.[ \t]+(.*)$/.exec(lines[i]);
        if (!match) break;
        items.push({ number: match[1], content: parseInline(match[2]) });
        i += 1;
      }
      blocks.push({ type: 'numbers', items });
      continue;
    }
    const quote = /^[ \t]*>[ \t]+(.*)$/.exec(lines[i]);
    if (quote) {
      const items = [];
      while (i < lines.length) {
        const match = /^[ \t]*>[ \t]+(.*)$/.exec(lines[i]);
        if (!match) break;
        items.push(parseInline(match[1]));
        i += 1;
      }
      blocks.push({ type: 'quotes', items });
      continue;
    }
    blocks.push({ type: 'line', content: parseInline(lines[i]) });
    i += 1;
  }
  return blocks;
}
