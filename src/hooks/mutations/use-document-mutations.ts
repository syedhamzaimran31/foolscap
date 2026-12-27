import { useMutation, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/constants/query-keys";
import type { SaveContentInput, ShareInput, TitleInput } from "@/schemas/document";
import * as documentService from "@/services/document.service";
import { loadPage } from "@/utils/load-page";

const openDocument = ({ id }: { id: string }) => loadPage(`/documents/${id}`);

export const useCreateDocument = () =>
  useMutation({ mutationFn: documentService.createDocument, onSuccess: openDocument });

export const useImportDocument = () =>
  useMutation({ mutationFn: documentService.importDocument, onSuccess: openDocument });

export const useSaveContent = (id: string) =>
  useMutation({
    mutationFn: (input: SaveContentInput) => documentService.saveContent(id, input),
    meta: { handlesOwnErrors: true },
  });

function useInvalidatingMutation<T>(mutationFn: (input: T) => Promise<unknown>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.documents.all }),
  });
}

export const useRenameDocument = (id: string) => {
  const client = useQueryClient();
  return useMutation({
    mutationKey: queryKeys.documents.rename,
    mutationFn: (input: TitleInput) => documentService.renameDocument(id, input),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.documents.all }),
  });
};

export const useDeleteDocument = () => useInvalidatingMutation(documentService.deleteDocument);

export const useShareDocument = (id: string) =>
  useInvalidatingMutation((input: ShareInput) => documentService.shareDocument(id, input));

export const useUnshareDocument = (id: string) =>
  useInvalidatingMutation((userId: string) => documentService.unshareDocument(id, userId));
