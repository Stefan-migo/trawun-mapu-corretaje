(() => {
  const database = new Promise((resolve, reject) => {
    const request = indexedDB.open('chileland-preview', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('records');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

  async function operation(mode, callback) {
    const db = await database;
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('records', mode);
      const request = callback(transaction.objectStore('records'));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error);
      transaction.onerror = () => reject(transaction.error);
    });
  }

  window.ChileLandCMS = {
    async load() {
      return (await operation('readonly', store => store.get('site'))) ??
        { properties: [], landing: {}, hideSamples: false };
    },
    save(state) {
      return operation('readwrite', store => store.put(state, 'site'));
    },
    async upload(media) {
      const key = 'file:' + crypto.randomUUID();
      await operation('readwrite', store => store.put(media, key));
      return key;
    },
    async mediaUrl(key) {
      if (!key?.startsWith('file:')) return key ?? '';
      const file = await operation('readonly', store => store.get(key));
      return file ? URL.createObjectURL(file) : '';
    }
  };
})();
