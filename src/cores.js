const lruMap = new Map();
const pendingMaps = new Map();

// 释放内存：增加 max 参数支持全局配置
export const handleLruDel = (max = 150) => {
  if (lruMap.size <= max) return;
  const keyToDel = lruMap.keys().next().value;
  URL.revokeObjectURL(lruMap.get(keyToDel));
  lruMap.delete(keyToDel);
};

export const unDouble = async (lazyUrl, fn, lruMax) => {
  if (pendingMaps.has(lazyUrl)) {
    pendingMaps.get(lazyUrl).push(fn);
  } else {
    pendingMaps.set(lazyUrl, [fn]);
    
    // 动态维护 LRU 容量
    handleLruDel(lruMax);

    try {
      const res = await fetch(lazyUrl);
      if (!res.ok) throw new Error('Network error');
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);

      lruMap.set(lazyUrl, blobUrl);
      const queue = pendingMaps.get(lazyUrl);
      if (queue) queue.forEach((callback) => callback(blobUrl));
    } catch (error) {
      console.error('Image Load Error:', error);
      // 失败时可以回调 null，让组件显示占位图或错误图
      // 兜底
    //   const queueFailed = pendingMaps.get(lazyUrl);
    //   if (queueFailed) queueFailed.forEach((callback) => callback(null));
    } finally {
      pendingMaps.delete(lazyUrl);
    }
  }
};

export { lruMap };