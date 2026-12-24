import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { PropertyStatus } from "@sunrise/shared";
import { getErrorMessage } from "@/lib/errors";
import { statusLabel } from "@/lib/format";
import { undoToast } from "@/lib/undo-toast";
import { propertyService, type PropertyList, type PropertyParams } from "@/services/properties";

export const useAdminProperties = (params: PropertyParams) =>
  useQuery({
    queryKey: ["properties", "admin", params],
    queryFn: () => propertyService.list(params),
    placeholderData: keepPreviousData,
  });

// Starts from the copy a list already loaded, so opening a property shows it at once
export const useProperty = (id: string) => {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: ["property", id],
    queryFn: () => propertyService.get(id),
    retry: false,
    placeholderData: () =>
      queryClient
        .getQueriesData<Partial<PropertyList>>({ queryKey: ["properties"] })
        .flatMap(([, list]) => list?.properties ?? [])
        .find((property) => property._id === id),
  });
};

export const usePropertyStats = () =>
  useQuery({ queryKey: ["properties", "stats"], queryFn: propertyService.stats });

// Any property change can move lists, stats and the detail view, so all of them refetch
const usePropertyMutation = <T, R>(
  mutationFn: (input: T) => Promise<R>,
  // Tells the user it worked; refresh reloads everything an undo would change back
  announce?: (input: T, refresh: () => Promise<unknown>) => void,
  // Stay pending until the new data is on screen, so a control showing its new value never flips back
  { waitForRefetch = false } = {},
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (_result, input) => {
      const refresh = () =>
        Promise.all([
          queryClient.invalidateQueries({ queryKey: ["properties"] }),
          queryClient.invalidateQueries({ queryKey: ["property"] }),
        ]);
      const refetch = refresh();
      announce?.(input, refresh);
      if (waitForRefetch) return refetch;
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
};

export const useDeleteProperty = () =>
  usePropertyMutation(
    (id: string) => propertyService.remove(id),
    () => toast.success("Property deleted"),
  );

export const useUpdatePropertyStatus = () =>
  usePropertyMutation(
    ({ id, status }: { id: string; status: PropertyStatus; previous: PropertyStatus }) =>
      propertyService.updateStatus(id, status),
    ({ id, status, previous }, refresh) =>
      undoToast(`Marked as ${statusLabel(status).toLowerCase()}`, async () => {
        await propertyService.updateStatus(id, previous);
        await refresh();
      }),
    { waitForRefetch: true },
  );

export const useToggleFeatured = () =>
  usePropertyMutation((id: string) => propertyService.toggleFeatured(id), undefined, {
    waitForRefetch: true,
  });

export const useSaveProperty = () =>
  usePropertyMutation(({ id, payload }: { id?: string; payload: object }) =>
    id ? propertyService.update(id, payload) : propertyService.create(payload),
  );
