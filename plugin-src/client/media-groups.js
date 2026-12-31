// Groups pending attachments into sends and stored messages into album display entries.
export function planPendingMedia(files) {
  const ops = [];
  let album = [];
  const flush = () => {
    if (album.length >= 2) ops.push({ type: 'album', files: album });
    else if (album.length === 1) ops.push({ type: 'media', files: album });
    album = [];
  };
  for (const file of Array.isArray(files) ? files : []) {
    if (!file) continue;
    if (file.kind === 'image' || file.kind === 'video') album.push(file);
    else {
      flush();
      ops.push({ type: 'media', files: [file] });
    }
  }
  flush();
  return ops;
}

export function groupMessagesForDisplay(messages, { searchActive = false } = {}) {
  const list = Array.isArray(messages) ? messages : [];
  if (searchActive) {
    return list.map(message => ({ key: message.id, message, albumItems: null, albumParent: null, timestamp: message.timestamp, ids: [message.id] }));
  }
  const albums = new Map();
  const parents = new Map();
  for (const message of list) {
    if (!message) continue;
    if (message.albumParent) parents.set(message.id, message);
    if (!message.albumParentId) continue;
    let entry = albums.get(message.albumParentId);
    if (!entry) { entry = { items: [] }; albums.set(message.albumParentId, entry); }
    entry.items.push(message);
  }
  for (const entry of albums.values()) {
    entry.items.sort((a, b) => (a.timestamp - b.timestamp) || (a.receivedAt - b.receivedAt));
  }
  const entries = [];
  const seen = new Set();
  for (const message of list) {
    if (!message) continue;
    if (message.albumParent) continue;
    if (message.albumParentId) {
      if (seen.has(message.albumParentId)) continue;
      seen.add(message.albumParentId);
      const entry = albums.get(message.albumParentId);
      const items = entry?.items?.length ? entry.items : [message];
      const last = items[items.length - 1] || message;
      const parent = parents.get(message.albumParentId) || null;
      entries.push({
        key: `album-${message.albumParentId}`,
        message: last,
        albumItems: items,
        albumParent: parent,
        timestamp: last.timestamp ?? message.timestamp,
        ids: [...items.map(item => item.id), ...(parent ? [parent.id] : [])],
      });
    } else {
      entries.push({
        key: message.id,
        message,
        albumItems: null,
        albumParent: null,
        timestamp: message.timestamp,
        ids: [message.id],
      });
    }
  }
  return entries;
}
