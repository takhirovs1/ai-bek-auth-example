import { makeAutoObservable } from "mobx";
import { makePersistable } from "mobx-persist-store";

class AuthStore {
  isAuthorized = false;
  user = null; // { id, phone, name, provider }
  pendingPhone = ""; // OTP bosqichi uchun, persist qilinmaydi

  constructor() {
    makeAutoObservable(this);
    makePersistable(this, {
      name: "AIBek.AuthStore",
      properties: ["isAuthorized", "user"],
      storage: window.localStorage,
    });
  }

  setPendingPhone(phone) { this.pendingPhone = phone; }
  setCredentials(user) {
    this.user = user;
    this.isAuthorized = true;
    this.pendingPhone = "";
  }
  logout() {
    this.isAuthorized = false;
    this.user = null;
  }
}

export default new AuthStore();
