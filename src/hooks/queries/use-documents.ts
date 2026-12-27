import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/constants/query-keys";
import * as documentService from "@/services/document.service";
import type { DocumentDetail, DocumentLists } from "@/types/document";

export const useDocuments = (initialData: DocumentLists) =>
  useQuery({ queryKey: queryKeys.documents.lists, queryFn: documentService.getDocuments, initialData });

export const useDocument = (initialData: DocumentDetail) =>
  useQuery({
    queryKey: queryKeys.documents.detail(initialData.id),
    queryFn: () => documentService.getDocument(initialData.id),
    initialData,
    refetchOnWindowFocus: false,
  });
