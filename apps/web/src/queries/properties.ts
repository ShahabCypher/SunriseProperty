import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { PropertyStatus } from "@sunrise/shared";
import { getErrorMessage } from "@/lib/errors";
import { propertyService, type PropertyParams } from "@/services/properties";

export const useAdminProperties = (params: PropertyParams) =>
  useQuery({
    queryKey: ["properties", "admin", params],
    queryFn: () => propertyService.list(params),
    placeholderData: keepPreviousData,
  });

export const useProperty = (id: string) =>
  useQuery({ queryKey: ["property", id], queryFn: () => propertyService.get(id), retry: false });

export const usePropertyStats = () =>
  useQuery({ queryKey: ["properties", "stats"], queryFn: propertyService.stats });

// Any property change can move lists, stats and the detail view, so all of them refetch
const usePropertyMutation = <T, R>(mutationFn: (input: T) => Promise<R>, success?: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["properties"] });
      queryClient.invalidateQueries({ queryKey: ["property"] });
      if (success) toast.success(success);
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
};

export const useDeleteProperty = () =>
  usePropertyMutation((id: string) => propertyService.remove(id), "Property deleted");

export const useUpdatePropertyStatus = () =>
  usePropertyMutation(
    ({ id, status }: { id: string; status: PropertyStatus }) =>
      propertyService.updateStatus(id, status),
    "Status updated",
  );

export const useToggleFeatured = () =>
  usePropertyMutation((id: string) => propertyService.toggleFeatured(id));

type Save = {
  id?: string;
  payload: Record<string, unknown>;
  imageUrls: string[];
  removedImageIds: string[];
  // The chosen cover: an existing image, or one of imageUrls once it has an id
  coverImageId?: string;
  coverImageUrl?: string;
};

export const useSaveProperty = () =>
  usePropertyMutation(
    async ({ id, payload, imageUrls, removedImageIds, coverImageId, coverImageUrl }: Save) => {
      if (!id) return propertyService.create({ ...payload, imageUrls });
      let saved = await propertyService.update(id, payload);
      for (const imageId of removedImageIds) saved = await propertyService.removeImage(id, imageId);
      if (imageUrls.length > 0) saved = await propertyService.addImages(id, imageUrls);
      const coverId =
        coverImageId ?? saved.images.find((image) => image.url === coverImageUrl)?._id;
      const current = saved.images.find((image) => image._id === coverId);
      if (current && !current.isPrimary)
        saved = await propertyService.setPrimaryImage(id, current._id);
      return saved;
    },
  );
