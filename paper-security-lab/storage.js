const tables = ['records', 'versions', 'images'];
const mediaPath = '/api/media/';
const imageUrls = new Map();
let connection;

function database() {
  if (!connection) {
    connection = new Promise((resolve, reject) => {
      const request = indexedDB.open('paper-security-lab', 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        db.createObjectStore('records', { keyPath: 'id' });
        db.createObjectStore('versions', { keyPath: ['id', 'version'] });
        db.createObjectStore('images');
      };
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => {
          db.close();
          connection = undefined;
        };
        resolve(db);
      };
      request.onerror = () => reject(new Error('无法读取此浏览器的存储。'));
    });
  }
  return connection;
}

async function read(store, key) {
  const db = await database();
  return new Promise((resolve, reject) => {
    const table = db.transaction(store).objectStore(store);
    const request = key === undefined ? table.getAll() : table.get(key);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error('无法读取已保存的资料。'));
  });
}

export function getRecords() {
  return read('records');
}

export async function getVersions() {
  const versions = await read('versions');
  return versions.sort((a, b) => b.date.localeCompare(a.date) || b.version - a.version);
}

export async function saveRecord(id, data, version, summary, images) {
  const db = await database();
  const updated = { ...data, id, version: version + 1, date: new Date().toISOString() };
  return new Promise((resolve, reject) => {
    const tx = db.transaction(tables, 'readwrite');
    const records = tx.objectStore('records');
    const current = records.get(id);
    let conflict = false;
    current.onsuccess = () => {
      if ((current.result?.version ?? 0) !== version) {
        conflict = true;
        tx.abort();
        return;
      }
      records.put(updated);
      tx.objectStore('versions').add({ ...updated, summary });
      for (const [path, image] of images) tx.objectStore('images').add(image, path);
    };
    tx.oncomplete = () => resolve(updated);
    tx.onabort = () => reject(new Error(conflict
      ? '此条目已更新，请刷新后再编辑。'
      : '未能保存记录。请检查浏览器存储空间后重试。'));
  });
}

export function stageImage(file, images) {
  const path = mediaPath + crypto.randomUUID();
  images.set(path, file);
  return path;
}

export async function loadMedia(path) {
  if (!imageUrls.has(path)) {
    const image = await read('images', path);
    if (!image) throw new Error('图片不存在。');
    if (!imageUrls.has(path)) imageUrls.set(path, URL.createObjectURL(image));
  }
  return imageUrls.get(path);
}
