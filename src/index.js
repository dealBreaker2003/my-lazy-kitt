import { unDouble, lruMap } from './cores.js';

/**
 * @typedef {Object} LazyOptions
 * @property {number} [threshold] - 交叉比例 (0-1)
 * @property {number} [lruMax] - 内存缓存最大数量
 * @property {string} [rootMargin] - 视口外扩边距 (如 '100px')
 * @property {string} [loading] - 占位图 URL
 */
export default {
  /**
   * @param {import('vue').App} app
   * @param {LazyOptions} options
   */
  install(app, options = {}) {
    console.log('插件生效初始化', options);
    // 1. 配置默认参数
    const defaultOptions = {
      rootMargin: '0px',
      threshold: 0.25,
      lruMax: 150,
      loading: '', // 占位图
      ...options,
    };

    // 2. 创建单例观察器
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
        threshold: defaultOptions.threshold,
      },
    );

    // 3. 注册全局指令 v-lazy
    app.directive('lazy', {
      beforeMount(el, binding) {
        // 设置初始占位图，自己传入
        if (defaultOptions.loading) {
          el.src = defaultOptions.loading;
        }
        el.dataset.url = binding.value;
      },
      mounted(el, binding) {
        const imageUrl = binding.value;
        // 缓存命中检测
        if (lruMap.has(imageUrl)) {
          el.src = lruMap.get(imageUrl);
        } else {
          observer.observe(el);
        }
      },
      unmounted(el) {
        observer.unobserve(el);
      },
    });
  },
};
