import { Directive } from 'vue';

declare module '@vue/runtime-core' {
  export interface GlobalDirectives {
    /**
     * MyLazyKitt: 基于 LRU 缓存与请求去重的解耦式懒加载指令
     */
    'v-lazy': Directive<HTMLImageElement, string>;
  }
}

interface LazyOptions {
  threshold?: number;
  lruMax?: number;
  rootMargin?: string;
  loading?: string;
}

declare const plugin: {
  install: (app: any, options?: LazyOptions) => void;
};

export { type LazyOptions, plugin as default };
