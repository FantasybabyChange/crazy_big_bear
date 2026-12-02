System.register(["cc"], function (_export, _context) {
  "use strict";

  var _cclegacy, LocalStorageAdapter, WxStorageAdapter, _crd;

  function createStorage() {
    const wx = globalThis.wx;

    if (wx && typeof wx.setStorageSync === 'function') {
      return new WxStorageAdapter();
    }

    return new LocalStorageAdapter();
  }

  _export({
    LocalStorageAdapter: void 0,
    WxStorageAdapter: void 0,
    createStorage: createStorage
  });

  return {
    setters: [function (_cc) {
      _cclegacy = _cc.cclegacy;
    }],
    execute: function () {
      _crd = true;

      _cclegacy._RF.push({}, "5fa06xYWIdEKZj8R1SZWL6D", "storage", undefined);

      _export("LocalStorageAdapter", LocalStorageAdapter = class LocalStorageAdapter {
        get(key) {
          try {
            return localStorage.getItem(key);
          } catch (e) {
            console.warn('storage read failed', e);
            return null;
          }
        }

        set(key, value) {
          try {
            localStorage.setItem(key, value);
          } catch (e) {
            console.warn('storage write failed', e);
          }
        }

      });

      _export("WxStorageAdapter", WxStorageAdapter = class WxStorageAdapter {
        get(key) {
          try {
            var _wx;

            const v = (_wx = globalThis.wx) == null ? void 0 : _wx.getStorageSync(key);
            return v || null;
          } catch (e) {
            console.warn('wx storage read failed', e);
            return null;
          }
        }

        set(key, value) {
          try {
            var _wx2;

            (_wx2 = globalThis.wx) == null || _wx2.setStorageSync(key, value);
          } catch (e) {
            console.warn('wx storage write failed', e);
          }
        }

      });

      _cclegacy._RF.pop();

      _crd = false;
    }
  };
});
//# sourceMappingURL=8eb8f07baeec55f04ced459689a1fc94b0383c8e.js.map