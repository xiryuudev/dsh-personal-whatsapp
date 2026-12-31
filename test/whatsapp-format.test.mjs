import test from 'node:test';
import assert from 'node:assert/strict';

import { parseWhatsappLine, parseWhatsappMessage } from '../plugin-src/client/whatsapp-format.js';

function plain(nodes) {
  return nodes.map(node => {
    if (node.type === 'text') return node.value;
    if (node.type === 'url') return node.value;
    if (node.type === 'mention') return `@${node.digits}`;
    if (node.type === 'code' || node.type === 'mono') return node.value;
    return plain(node.children);
  }).join('');
}

test('parses WhatsApp inline bold, italic, strikethrough and code', () => {
  const nodes = parseWhatsappLine('a *bold* _italic_ ~strike~ `code` ```mono```');
  assert.deepEqual(nodes.map(node => node.type), ['text', 'strong', 'text', 'em', 'text', 'strike', 'text', 'code', 'text', 'mono']);
  assert.equal(nodes[1].children[0].value, 'bold');
  assert.equal(nodes[3].children[0].value, 'italic');
  assert.equal(nodes[5].children[0].value, 'strike');
  assert.equal(nodes[7].value, 'code');
  assert.equal(nodes[9].value, 'mono');
  assert.equal(plain(parseWhatsappLine('*_both_*')), 'both');
  assert.deepEqual(parseWhatsappLine('*_both_*')[0], {
    type: 'strong',
    children: [{ type: 'em', children: [{ type: 'text', value: 'both' }] }],
  });
});

test('keeps unsupported markdown markers literal', () => {
  for (const sample of ['**bold**', '__italic__', '~~strike~~', '# heading', '| a | b |', '*bold', 'text_']) {
    const nodes = parseWhatsappLine(sample);
    assert.equal(nodes.some(node => node.type !== 'text' && node.type !== 'url' && node.type !== 'mention'), false, sample);
    assert.equal(plain(nodes), sample);
  }
});

test('protects formatting inside code and URLs, and links bare URLs only', () => {
  const code = parseWhatsappLine('*bold _inside_* and `_not italic_`');
  assert.equal(plain(code), 'bold inside and _not italic_');
  assert.equal(code[0].type, 'strong');
  assert.equal(code[0].children[1].type, 'em');
  assert.equal(code[2].type, 'code');
  assert.equal(code[2].value, '_not italic_');
  assert.equal(plain(parseWhatsappLine('https://example.com/a_b_c')), 'https://example.com/a_b_c');
  assert.equal(parseWhatsappLine('https://example.com/a_b_c')[0].type, 'url');
  const link = parseWhatsappLine('[test](https://YouTube.com)');
  assert.deepEqual(link.map(node => node.type), ['text', 'url', 'text']);
  assert.equal(link[0].value, '[test](');
  assert.equal(link[1].value, 'https://YouTube.com');
  assert.equal(link[2].value, ')');
  assert.equal(parseWhatsappLine('@628111111111')[0].type, 'mention');
});

test('groups bullet, numbered and quote lines while preserving line breaks', () => {
  const blocks = parseWhatsappMessage('*Jumat, 22 Januari 2027*\n- satu\n* dua *bold*\n1. first\n2. second\n> quote _em_\n\nakhir');
  assert.deepEqual(blocks.map(block => block.type), ['line', 'bullets', 'numbers', 'quotes', 'line', 'line']);
  assert.equal(blocks[0].content[0].type, 'strong');
  assert.equal(blocks[1].items.length, 2);
  assert.equal(plain(blocks[1].items[0]), 'satu');
  assert.deepEqual(blocks[1].items[1].map(node => node.type), ['text', 'strong']);
  assert.deepEqual(blocks[2].items.map(item => item.number), ['1', '2']);
  assert.deepEqual(blocks[3].items[0].map(node => node.type), ['text', 'em']);
  assert.deepEqual(blocks[5].content, [{ type: 'text', value: 'akhir' }]);
});

test('bullet line with leading spaces is still a list, while bold-only line is not', () => {
  const blocks = parseWhatsappMessage('   - Waktu: 08:00\n   - Matkul: IS001');
  assert.deepEqual(blocks.map(block => block.type), ['bullets']);
  assert.equal(blocks[0].items.length, 2);
  assert.deepEqual(parseWhatsappMessage('*bold*')[0].type, 'line');
});
