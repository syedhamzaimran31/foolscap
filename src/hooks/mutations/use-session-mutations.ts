import { useMutation } from "@tanstack/react-query";
import { loadPage } from "@/utils/load-page";
import * as sessionService from "@/services/session.service";

export const useSignIn = () =>
  useMutation({ mutationFn: sessionService.signIn, onSuccess: () => loadPage("/") });

export const useSignOut = () =>
  useMutation({ mutationFn: sessionService.signOut, onSuccess: () => loadPage("/sign-in") });
