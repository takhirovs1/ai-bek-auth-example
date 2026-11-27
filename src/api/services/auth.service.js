import { useMutation } from "@tanstack/react-query";
import { DEMO_OTP } from "config/runtime-config";
import { sleep, uid } from "utils";

// Hozircha mock: backend tayyor bo'lganda shu yerda fetch/http chaqiruvlari bo'ladi,
// hook'lar imzosi o'zgarmaydi.
const authService = {
  sendOtp: async ({ phone }) => { await sleep(700); return { phone, ttl: 60 }; },
  verifyOtp: async ({ phone, code }) => {
    await sleep(600);
    if (code !== DEMO_OTP) throw new Error("Kod noto'g'ri. Demo kodi: " + DEMO_OTP);
    return { id: uid("u"), phone, name: "", provider: "phone" };
  },
};

export const useSendOtpMutation = (o = {}) => useMutation({ mutationFn: authService.sendOtp, ...o });
export const useVerifyOtpMutation = (o = {}) => useMutation({ mutationFn: authService.verifyOtp, ...o });

export default authService;
