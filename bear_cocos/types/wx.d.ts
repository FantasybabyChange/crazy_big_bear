// 微信小游戏 API 最小类型声明
// 完整类型可安装 minigame-api-typings: npm install minigame-api-typings

declare const wx: {
  getStorageSync(key: string): any;
  setStorageSync(key: string, value: any): void;
  removeStorageSync(key: string): void;
  getSystemInfoSync(): {
    screenWidth: number;
    screenHeight: number;
    windowWidth: number;
    windowHeight: number;
    pixelRatio: number;
    statusBarHeight: number;
    language: string;
    version: string;
    platform: string;
  };
  createCanvas(): any;
  createImage(): any;
  createInnerAudioContext(): {
    src: string;
    loop: boolean;
    volume: number;
    play(): void;
    pause(): void;
    stop(): void;
    destroy(): void;
    onPlay(fn: () => void): void;
    onEnded(fn: () => void): void;
    onError(fn: (err: any) => void): void;
  };
  onTouchStart(fn: (e: any) => void): void;
  onTouchMove(fn: (e: any) => void): void;
  onTouchEnd(fn: (e: any) => void): void;
  onTouchCancel(fn: (e: any) => void): void;
  requestAnimationFrame(fn: (t: number) => void): number;
  cancelAnimationFrame(id: number): void;
  setPreferredFramesPerSecond(fps: number): void;
  onShow(fn: () => void): void;
  onHide(fn: () => void): void;
  showToast(opt: { title: string; icon?: string; duration?: number }): void;
  showModal(opt: {
    title: string;
    content: string;
    showCancel?: boolean;
    confirmText?: string;
    cancelText?: string;
    success?: (res: { confirm: boolean; cancel: boolean }) => void;
  }): void;
  showLoading(opt: { title: string }): void;
  hideLoading(): void;
  vibrateShort(): void;
  setKeepScreenOn(opt: { keepScreenOn: boolean }): void;
  getUpdateManager(): {
    onCheckForUpdate(fn: (res: { hasUpdate: boolean }) => void): void;
    onUpdateReady(fn: () => void): void;
    applyUpdate(): void;
  };
};
