import test from 'node:test';
import assert from 'node:assert/strict';

import { groupMessagesForDisplay, planPendingMedia } from '../plugin-src/client/media-groups.js';

test('planPendingMedia turns consecutive photos/videos into one album and keeps other files single', () => {
  const plan = planPendingMedia([
    { id: 'a', kind: 'image' },
    { id: 'b', kind: 'video' },
    { id: 'c', kind: 'document' },
    { id: 'd', kind: 'image' },
  ]);
  assert.deepEqual(plan.map(op => ({ type: op.type, ids: op.files.map(file => file.id) })), [
    { type: 'album', ids: ['a', 'b'] },
    { type: 'media', ids: ['c'] },
    { type: 'media', ids: ['d'] },
  ]);
  assert.deepEqual(planPendingMedia([{ id: 'a', kind: 'audio' }, { id: 'b', kind: 'audio' }]).map(op => op.type), ['media', 'media']);
  assert.deepEqual(planPendingMedia([{ id: 'a', kind: 'image' }, { id: 'b', kind: 'image' }, { id: 'c', kind: 'image' }])[0].files.length, 3);
});

test('groupMessagesForDisplay hides album parents and merges children into one entry', () => {
  const messages = [
    { id: 'before', type: 'text', timestamp: 100 },
    { id: 'parent', type: 'other', albumParent: { expectedImageCount: 2, expectedVideoCount: 1 }, timestamp: 200, receivedAt: 1 },
    { id: 'c2', type: 'image', albumParentId: 'parent', timestamp: 200, receivedAt: 3 },
    { id: 'c1', type: 'image', albumParentId: 'parent', timestamp: 200, receivedAt: 2 },
    { id: 'c3', type: 'video', albumParentId: 'parent', timestamp: 201, receivedAt: 4 },
    { id: 'after', type: 'text', timestamp: 300 },
  ];
  const entries = groupMessagesForDisplay(messages);
  assert.deepEqual(entries.map(entry => entry.key), ['before', 'album-parent', 'after']);
  const album = entries[1];
  assert.deepEqual(album.albumItems.map(item => item.id), ['c1', 'c2', 'c3']);
  assert.equal(album.albumParent.id, 'parent');
  assert.equal(album.message.id, 'c3');
  assert.equal(album.timestamp, 201);
  assert.deepEqual(album.ids, ['c1', 'c2', 'c3', 'parent']);
  // Search results remain individual per matched child.
  const search = groupMessagesForDisplay(messages.filter(message => message.id === 'c1' || message.id === 'c3'), { searchActive: true });
  assert.deepEqual(search.map(entry => entry.key), ['c1', 'c3']);
  assert.equal(search[0].albumItems, null);
});
