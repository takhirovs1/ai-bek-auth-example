// Oila kanali: bir brauzerdagi bola va ota-ona oynalari (showcase'dagi ikki telefon) o'rtasida xabar almashish.
// Haqiqiy ilovada bu — server (push / websocket). BroadcastChannel o'ziga xabar yubormaydi.
const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("aibek-family") : null;
const listeners = new Set();

if (channel) channel.onmessage = (e) => listeners.forEach((fn) => fn(e.data));

export const send = (type, data = {}) => channel?.postMessage({ type, data: JSON.parse(JSON.stringify(data)) }); // MobX proxy → oddiy obyekt

export const listen = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
