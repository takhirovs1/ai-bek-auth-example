import { makeAutoObservable } from "mobx";
import { makePersistable } from "mobx-persist-store";
import { uid } from "utils";

class AppStore {
  theme = "light"; // light | dark | system
  language = "auto"; // auto | uz | uz_cyrl | kaa | ru | en
  deviceId = uid("dev");

  // Persist qilinmaydigan UI holati
  toast = null;

  constructor() {
    makeAutoObservable(this);
    makePersistable(this, {
      name: "AIBek.AppStore.v2",
      properties: ["theme", "language", "deviceId"],
      storage: window.localStorage,
    });
  }

  setTheme(t) { this.theme = t; }
  setLanguage(l) { this.language = l; }
  showToast(text, tone = "default") {
    this.toast = { id: uid("t"), text, tone };
    const id = this.toast.id;
    setTimeout(() => { if (this.toast?.id === id) this.toast = null; }, 2200);
  }
}

export default new AppStore();
