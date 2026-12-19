"use client";

import { useEffect, useMemo, useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Controller,
  useFieldArray,
  useForm,
  useWatch,
  type FieldErrors,
  type Resolver,
} from "react-hook-form";
import { toNestErrors } from "@hookform/resolvers";
import { toast } from "sonner";
import { FiX } from "react-icons/fi";
import {
  AREA_UNITS,
  CURRENCIES,
  PROPERTY_STATUSES,
  PROPERTY_TYPES,
  propertyCreateSchema,
  type Property,
} from "@sunrise/shared";
import { capitalize } from "@/lib/format";
import { getImageSrc } from "@/lib/image";
import { useAuth } from "@/stores/auth";
import { useSaveProperty } from "@/queries/properties";
import { FormField } from "@/components/FormField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { PropertyMap } from "@/components/properties/PropertyMapLazy";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formPath, toFormValues, toPayload, type PropertyFormValues } from "./property-form";

const MAX_IMAGES = 10;

// Validates the exact payload the API will receive with the API's own schema, then points each issue at its input
const resolver: Resolver<PropertyFormValues> = async (values, _context, options) => {
  const result = propertyCreateSchema.safeParse(toPayload(values, true));
  if (result.success) return { values, errors: {} };
  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const path = formPath(issue.path);
    errors[path] ??= { type: issue.code, message: issue.message };
  }
  return { values: {}, errors: toNestErrors(errors, options) };
};

const section = "space-y-4";
const heading = "text-lg font-semibold text-primary-dark";

export function PropertyForm({ property }: { property?: Property }) {
  const router = useRouter();
  const isAdmin = useAuth((s) => s.user?.role === "admin");
  const save = useSaveProperty();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting, submitCount, isDirty, isSubmitSuccessful },
  } = useForm<PropertyFormValues>({ resolver, defaultValues: toFormValues(property) });
  const features = useFieldArray({ control, name: "features" });
  const newImages = useFieldArray({ control, name: "imageUrls" });

  const [featureInput, setFeatureInput] = useState("");
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [imageUrlError, setImageUrlError] = useState("");
  const [existingImages, setExistingImages] = useState(property?.images ?? []);
  const [removedImageIds, setRemovedImageIds] = useState<string[]>([]);
  // The cover photo: an existing image's id, or "new:<url>" for one added in this form
  const initialCover =
    (property?.images.find((img) => img.isPrimary) ?? property?.images[0])?._id ?? "";
  const [cover, setCover] = useState(initialCover);

  const hasChanges = isDirty || removedImageIds.length > 0 || cover !== initialCover;
  // Warn before closing or reloading the tab with unsaved edits.
  // shortcut: in-app link clicks (sidebar, header) aren't intercepted; App Router has no hook for that yet
  useEffect(() => {
    if (!hasChanges || isSubmitSuccessful) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasChanges, isSubmitSuccessful]);

  const leave = () =>
    router.push(property ? `/admin/properties/${property._id}/view` : "/admin/properties");

  const onEnter = (action: () => void) => (e: KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      action();
    }
  };

  const addFeature = () => {
    const value = featureInput.trim();
    if (value && !features.fields.some((f) => f.value.toLowerCase() === value.toLowerCase())) {
      features.append({ value });
    }
    setFeatureInput("");
  };

  const addImageUrl = () => {
    const url = imageUrlInput.trim();
    if (!url) return;
    let protocol = "";
    try {
      protocol = new URL(url).protocol;
    } catch {
      // handled below
    }
    if (protocol !== "http:" && protocol !== "https:") {
      setImageUrlError("Enter a full image URL starting with https://");
      return;
    }
    if (existingImages.length + newImages.fields.length >= MAX_IMAGES) {
      setImageUrlError(`A property can have at most ${MAX_IMAGES} images`);
      return;
    }
    newImages.append({ url });
    setImageUrlInput("");
    setImageUrlError("");
  };

  const removeExistingImage = (imageId: string) => {
    setExistingImages((prev) => prev.filter((img) => img._id !== imageId));
    setRemovedImageIds((prev) => [...prev, imageId]);
    if (cover === imageId) setCover("");
  };

  const removeNewImage = (index: number) => {
    if (cover === `new:${newImages.fields[index].url}`) setCover("");
    newImages.remove(index);
  };

  const onSubmit = handleSubmit(async (values) => {
    const { imageUrls, ...payload } = toPayload(values, isAdmin);
    const coverUrl = cover.startsWith("new:") ? cover.slice(4) : undefined;
    let saved;
    try {
      saved = await save.mutateAsync({
        id: property?._id,
        payload,
        // A new property takes its first image as the cover
        imageUrls: coverUrl
          ? [coverUrl, ...imageUrls.filter((url) => url !== coverUrl)]
          : imageUrls,
        removedImageIds,
        coverImageId: !coverUrl && cover !== initialCover ? cover : undefined,
        coverImageUrl: coverUrl,
      });
    } catch {
      return; // the mutation already showed the error
    }
    toast.success(property ? "Property updated" : "Property created");
    router.push(`/admin/properties/${saved?._id ?? property?._id}/view`);
  });

  const [latitude, longitude] = useWatch({
    control,
    name: ["location.latitude", "location.longitude"],
  });
  // Shows where the typed coordinates point, so a swapped latitude/longitude is caught before saving
  const lat = Number(latitude);
  const lng = Number(longitude);
  const hasCoords =
    latitude.trim() !== "" &&
    longitude.trim() !== "" &&
    Math.abs(lat) <= 90 &&
    Math.abs(lng) <= 180;
  const mapPreview = useMemo(
    () =>
      hasCoords
        ? ({
            name: "This property",
            location: { coordinates: { type: "Point", coordinates: [lng, lat] } },
          } as Pick<Property, "name" | "location">)
        : null,
    [hasCoords, lat, lng],
  );
  // With no cover chosen, a new property uses its first image
  const coverKey =
    cover || (!property && newImages.fields[0] ? `new:${newImages.fields[0].url}` : "");
  const featureError = errors.features?.find?.((f) => f?.value)?.value;
  const hasErrors = submitCount > 0 && Object.keys(errors).length > 0;

  return (
    <div className="rounded-lg border border-gray-200 bg-pure-white p-6 shadow-md">
      <form onSubmit={onSubmit} noValidate className="space-y-8">
        <div className={section}>
          <h3 className={heading}>Basic Information</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormField id="property-name" label="Property Name *" error={errors.name}>
              <Input
                id="property-name"
                placeholder="Enter property name"
                aria-invalid={!!errors.name}
                {...register("name")}
              />
            </FormField>
            <FormField id="property-type" label="Property Type">
              <Controller
                control={control}
                name="propertyType"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="property-type" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PROPERTY_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>
                          {capitalize(type)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </FormField>
          </div>
          <FormField id="property-description" label="Description *" error={errors.description}>
            <Textarea
              id="property-description"
              rows={4}
              placeholder="Describe the property..."
              aria-invalid={!!errors.description}
              {...register("description")}
            />
          </FormField>
        </div>

        <div className={section}>
          <h3 className={heading}>Price Information</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-[2fr_1fr]">
            <FormField id="property-price" label="Price *" error={errors.price?.amount}>
              <Input
                id="property-price"
                type="number"
                min="0"
                placeholder="Enter price"
                aria-invalid={!!errors.price?.amount}
                {...register("price.amount")}
              />
            </FormField>
            <FormField id="property-currency" label="Currency">
              <Controller
                control={control}
                name="price.currency"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="property-currency" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CURRENCIES.map((item) => (
                        <SelectItem key={item} value={item}>
                          {item}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </FormField>
          </div>
        </div>

        <div className={section}>
          <h3 className={heading}>Location</h3>
          <FormField id="property-address" label="Address *" error={errors.location?.address}>
            <Input
              id="property-address"
              placeholder="Enter full address"
              aria-invalid={!!errors.location?.address}
              {...register("location.address")}
            />
          </FormField>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormField id="property-city" label="City *" error={errors.location?.city}>
              <Input
                id="property-city"
                placeholder="City"
                aria-invalid={!!errors.location?.city}
                {...register("location.city")}
              />
            </FormField>
            <FormField id="property-country" label="Country *" error={errors.location?.country}>
              <Input
                id="property-country"
                placeholder="Country"
                aria-invalid={!!errors.location?.country}
                {...register("location.country")}
              />
            </FormField>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormField id="property-latitude" label="Latitude *" error={errors.location?.latitude}>
              <Input
                id="property-latitude"
                type="number"
                step="any"
                placeholder="25.7617"
                aria-invalid={!!errors.location?.latitude}
                {...register("location.latitude")}
              />
            </FormField>
            <FormField
              id="property-longitude"
              label="Longitude *"
              error={errors.location?.longitude}
            >
              <Input
                id="property-longitude"
                type="number"
                step="any"
                placeholder="-80.1918"
                aria-invalid={!!errors.location?.longitude}
                {...register("location.longitude")}
              />
            </FormField>
          </div>
          <p className="text-xs text-light-gray">
            Tip: right-click the spot in Google Maps and click the numbers to copy them (latitude
            first).
          </p>
          {mapPreview && <PropertyMap property={mapPreview} className="h-56 sm:h-64" />}
        </div>

        <div className={section}>
          <h3 className={heading}>Property Details</h3>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            <FormField id="property-bedrooms" label="Bedrooms" error={errors.details?.bedrooms}>
              <Input
                id="property-bedrooms"
                type="number"
                min="0"
                placeholder="0"
                aria-invalid={!!errors.details?.bedrooms}
                {...register("details.bedrooms")}
              />
            </FormField>
            <FormField id="property-bathrooms" label="Bathrooms" error={errors.details?.bathrooms}>
              <Input
                id="property-bathrooms"
                type="number"
                min="0"
                step="0.5"
                placeholder="0"
                aria-invalid={!!errors.details?.bathrooms}
                {...register("details.bathrooms")}
              />
            </FormField>
            <FormField id="property-area" label="Area *" error={errors.details?.area?.value}>
              <Input
                id="property-area"
                type="number"
                min="1"
                placeholder="0"
                aria-invalid={!!errors.details?.area?.value}
                {...register("details.area.value")}
              />
            </FormField>
            <FormField id="property-area-unit" label="Area unit">
              <Controller
                control={control}
                name="details.area.unit"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="property-area-unit" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {AREA_UNITS.map((item) => (
                        <SelectItem key={item} value={item}>
                          {item === "sqm" ? "Square meters (m²)" : "Square feet (sq ft)"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormField id="property-buildYear" label="Build Year" error={errors.details?.buildYear}>
              <Input
                id="property-buildYear"
                type="number"
                placeholder="YYYY"
                aria-invalid={!!errors.details?.buildYear}
                {...register("details.buildYear")}
              />
            </FormField>
            <FormField id="property-status" label="Status">
              <Controller
                control={control}
                name="status"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="property-status" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PROPERTY_STATUSES.map((status) => (
                        <SelectItem key={status} value={status}>
                          {capitalize(status)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </FormField>
          </div>

          <FormField id="property-feature" label="Features" error={featureError}>
            <div className="flex gap-2">
              <Input
                id="property-feature"
                value={featureInput}
                onChange={(e) => setFeatureInput(e.target.value)}
                onKeyDown={onEnter(addFeature)}
                placeholder="e.g. Pool, then press Enter"
                maxLength={50}
              />
              <Button type="button" variant="outline" onClick={addFeature}>
                Add
              </Button>
            </div>
            {features.fields.length > 0 && (
              <ul className="flex flex-wrap gap-2" aria-label="Features">
                {features.fields.map((field, index) => (
                  <li
                    key={field.id}
                    className="flex items-center gap-1 rounded-full bg-light-section-background py-1 pr-1 pl-3 text-sm text-secondary-dark"
                  >
                    {field.value}
                    <button
                      type="button"
                      onClick={() => features.remove(index)}
                      aria-label={`Remove ${field.value}`}
                      className="rounded-full p-1 hover:bg-gray-200"
                    >
                      <FiX className="h-3 w-3" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </FormField>

          {isAdmin && (
            <div className="flex items-center">
              <input
                type="checkbox"
                id="property-isFeatured"
                className="h-4 w-4 rounded accent-main-gold"
                {...register("isFeatured")}
              />
              <label htmlFor="property-isFeatured" className="ml-2 text-sm text-secondary-dark">
                Featured Property
              </label>
            </div>
          )}
        </div>

        <div className={section}>
          <h3 className={heading}>Images</h3>

          {existingImages.length > 0 && (
            <ul className="grid grid-cols-3 gap-4 md:grid-cols-6" aria-label="Current images">
              {existingImages.map((image, index) => (
                <ImageTile
                  key={image._id}
                  src={getImageSrc(image.url)}
                  alt={image.alt || `image ${index + 1}`}
                  isCover={coverKey === image._id}
                  onMakeCover={() => setCover(image._id)}
                  onRemove={() => removeExistingImage(image._id)}
                />
              ))}
            </ul>
          )}

          <FormField
            id="property-image-url"
            label="Image URL"
            error={
              imageUrlError
                ? { message: imageUrlError }
                : (errors.imageUrls?.root ?? errors.imageUrls)
            }
            description={`Paste a link to a hosted image (up to ${MAX_IMAGES}). Pick the cover with "Make cover".`}
          >
            <div className="flex gap-2">
              <Input
                id="property-image-url"
                type="url"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                onKeyDown={onEnter(addImageUrl)}
                placeholder="https://example.com/image.jpg"
              />
              <Button type="button" onClick={addImageUrl}>
                Add
              </Button>
            </div>
          </FormField>

          {newImages.fields.length > 0 && (
            <ul className="grid grid-cols-3 gap-4 md:grid-cols-6" aria-label="New images">
              {newImages.fields.map((field, index) => (
                <ImageTile
                  key={field.id}
                  src={field.url}
                  alt={`new image ${index + 1}`}
                  isCover={coverKey === `new:${field.url}`}
                  onMakeCover={() => setCover(`new:${field.url}`)}
                  onRemove={() => removeNewImage(index)}
                />
              ))}
            </ul>
          )}
        </div>

        {hasErrors && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600"
          >
            Please fix the highlighted fields.
          </div>
        )}

        <div className="flex justify-end gap-4 border-t border-gray-200 pt-6">
          {hasChanges ? (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Discard your changes?</AlertDialogTitle>
                  <AlertDialogDescription>
                    The edits you made here haven&apos;t been saved and will be lost.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep editing</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={leave}
                    className="bg-destructive text-white hover:bg-destructive/90"
                  >
                    Discard
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          ) : (
            <Button type="button" variant="outline" onClick={leave}>
              Cancel
            </Button>
          )}
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : property ? "Update Property" : "Create Property"}
          </Button>
        </div>
      </form>
    </div>
  );
}

// One thumbnail in the image list: cover badge or a "Make cover" button, and a remove button
function ImageTile({
  src,
  alt,
  isCover,
  onMakeCover,
  onRemove,
}: {
  src: string;
  alt: string;
  isCover: boolean;
  onMakeCover: () => void;
  onRemove: () => void;
}) {
  return (
    <li className="relative">
      {/* eslint-disable-next-line @next/next/no-img-element -- images come from any host */}
      <img src={src} alt={alt} className="h-24 w-full rounded-lg object-cover" />
      {isCover ? (
        <span className="absolute inset-x-0 bottom-0 rounded-b-lg bg-main-gold py-0.5 text-center text-xs font-medium text-primary-dark">
          Cover
        </span>
      ) : (
        <button
          type="button"
          onClick={onMakeCover}
          className="absolute inset-x-0 bottom-0 rounded-b-lg bg-primary-dark/75 py-0.5 text-xs text-pure-white hover:bg-primary-dark"
        >
          Make cover
        </button>
      )}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${alt}`}
        className="absolute -top-2 -right-2 rounded-full bg-red-600 p-1.5 text-white shadow hover:bg-red-700"
      >
        <FiX className="h-4 w-4" />
      </button>
    </li>
  );
}
