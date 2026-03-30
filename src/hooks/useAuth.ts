"use client";

import { useMutation } from "@tanstack/react-query";
import { authApi } from "@/lib/api";
import { useAuthStore } from "@/stores/authStore";
import { ROLE_ROUTES } from "@/lib/constants";
import { useRouter } from "next/navigation";

export function useLogin() {
  const { login } = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      authApi.login(email, password),
    onSuccess: (data) => {
      login(data.token, data.user);
      if (data.needsPasswordChange) {
        router.push("/change-password");
      } else {
        router.push(ROLE_ROUTES[data.user.role]);
      }
    },
  });
}

export function useChangePassword() {
  const { login } = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: ({
      currentPassword,
      newPassword,
    }: {
      currentPassword: string;
      newPassword: string;
    }) => authApi.changePassword(currentPassword, newPassword),
    onSuccess: (data) => {
      login(data.token, data.user);
      router.push(ROLE_ROUTES[data.user.role]);
    },
  });
}
