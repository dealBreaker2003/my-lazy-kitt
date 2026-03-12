var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.js
var index_exports = {};
__export(index_exports, {
  default: () => index_default
});
module.exports = __toCommonJS(index_exports);

// src/cores.js
var lruMap = /* @__PURE__ */ new Map();
var pendingMaps = /* @__PURE__ */ new Map();
var handleLruDel = (max = 150) => {
  if (lruMap.size <= max) return;
  const keyToDel = lruMap.keys().next().value;
  URL.revokeObjectURL(lruMap.get(keyToDel));
  lruMap.delete(keyToDel);
};
var unDouble = async (lazyUrl, fn, lruMax) => {
  if (pendingMaps.has(lazyUrl)) {
    pendingMaps.get(lazyUrl).push(fn);
  } else {
    pendingMaps.set(lazyUrl, [fn]);
    handleLruDel(lruMax);
    try {
      const res = await fetch(lazyUrl);
      if (!res.ok) throw new Error("Network error");
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      lruMap.set(lazyUrl, blobUrl);
      const queue = pendingMaps.get(lazyUrl);
      if (queue) queue.forEach((callback) => callback(blobUrl));
    } catch (error) {
      console.error("Image Load Error:", error);
    } finally {
      pendingMaps.delete(lazyUrl);
    }
  }
};

// src/index.js
var index_default = {
  /**
   * @param {import('vue').App} app
   * @param {LazyOptions} options
   */
  install(app, options = {}) {
    console.log("\u63D2\u4EF6\u751F\u6548\u521D\u59CB\u5316", options);
    const defaultOptions = {
      rootMargin: "0px",
      threshold: 0.25,
      lruMax: 150,
      loading: "",
      // 占位图
      ...options
    };
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const img = entry.target;
            const imgUrl = img.dataset.url;
            const checkQueue = (blobUrl) => {
              if (blobUrl) {
                img.src = blobUrl;
              }
              observer.unobserve(img);
            };
            unDouble(imgUrl, checkQueue, defaultOptions.lruMax);
          }
        });
      },
      {
        rootMargin: defaultOptions.rootMargin,
        threshold: defaultOptions.threshold
      }
    );
    app.directive("lazy", {
      beforeMount(el, binding) {
        if (defaultOptions.loading) {
          el.src = defaultOptions.loading;
        }
        el.dataset.url = binding.value;
      },
      mounted(el, binding) {
        const imageUrl = binding.value;
        if (lruMap.has(imageUrl)) {
          el.src = lruMap.get(imageUrl);
        } else {
          observer.observe(el);
        }
      },
      unmounted(el) {
        observer.unobserve(el);
      }
    });
  }
};
