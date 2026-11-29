import { makeAutoObservable } from "mobx";
import { uid } from "utils";

const readQuery = () => {
  const q = new URLSearchParams(window.location.search);
  return { platform: q.get("device") === "android" ? "android" : "ios" };
};

// Qurilma: platforma (mockup uchun ?device=ios|android) va tizim ruxsat oynasi simulyatsiyasi.
class DeviceStore {
  platform = "ios";
  dialog = null; // { id, kind } — bitta native ruxsat oynasi
  _done = null;

  constructor() {
    makeAutoObservable(this, { _done: false });
    Object.assign(this, readQuery());
  }

  get isAndroid() {
    return this.platform === "android";
  }

  // Native oynani ko'rsatadi; foydalanuvchi tanlovi bilan resolve bo'ladi (true — ruxsat berildi).
  askPermission(kind) {
    return new Promise((resolve) => {
      this._done = resolve;
      this.dialog = { id: uid("d"), kind };
    });
  }

  answer(ok) {
    const done = this._done;
    this._done = null;
    this.dialog = null;
    done?.(ok);
  }
}

export default new DeviceStore();
