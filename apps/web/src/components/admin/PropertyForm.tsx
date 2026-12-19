"use client";

import { useState, type KeyboardEvent } from "react";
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
    formState: { errors, isSubmitting, submitCount },
  } = useForm<PropertyFormValues>({ resolver, defaultValues: toFormValues(property) });
  const features = useFieldArray({ control, name: "features" });
  const newImages = useFieldArray({ control, name: "imageUrls" });

  const [featureInput, setFeatureInput] = useState("");
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [imageUrlError, setImageUrlError] = useState("");
  const [existingImages, setExistingImages] = useState(property?.images ?? []);
  const [removedImageIds, setRemovedImageIds] = useState<string[]>([]);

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
  };

  const onSubmit = handleSubmit(async (values) => {
    const { imageUrls, ...payload } = toPayload(values, isAdmin);
    try {
      await save.mutateAsync({ id: property?._id, payload, imageUrls, removedImageIds });
    } catch {
      return; // the mutation already showed the error
    }
    toast.success(property ? "Property updated" : "Property created");
    router.push("/admin/properties");
  });

  const [areaUnit, currency] = useWatch({ control, name: ["details.area.unit", "price.currency"] });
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
          <FormField
            id="property-price"
            label="Price *"
            error={errors.price?.amount}
            description={`Price is in ${currency}`}
          >
            <Input
              id="property-price"
              type="number"
              min="0"
              placeholder="Enter price"
              aria-invalid={!!errors.price?.amount}
              {...register("price.amount")}
            />
          </FormField>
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
            <FormField
              id="property-area"
              label={`Area (${areaUnit === "sqm" ? "m²" : "sq ft"}) *`}
              error={errors.details?.area?.value}
            >
              <Input
                id="property-area"
                type="number"
                min="1"
                placeholder="0"
                aria-invalid={!!errors.details?.area?.value}
                {...register("details.area.value")}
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
            <div className="grid grid-cols-3 gap-4 md:grid-cols-6">
              {existingImages.map((image) => (
                <div key={image._id} className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element -- images come from any host */}
                  <img
                    src={getImageSrc(image.url)}
                    alt={image.alt || "Property image"}
                    className="h-20 w-full rounded-lg object-cover"
                  />
                  {image.isPrimary && (
                    <span className="absolute bottom-0 left-0 rounded-tr bg-main-gold px-1 text-xs text-primary-dark">
                      Primary
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => removeExistingImage(image._id)}
                    aria-label="Remove image"
                    className="absolute -top-2 -right-2 rounded-full bg-red-500 p-1 text-white hover:bg-red-600"
                  >
                    <FiX className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <FormField
            id="property-image-url"
            label="Image URL"
            error={
              imageUrlError
                ? { message: imageUrlError }
                : (errors.imageUrls?.root ?? errors.imageUrls)
            }
            description={`Paste a link to a hosted image (up to ${MAX_IMAGES}). The first one is the cover photo.`}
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
            <div className="grid grid-cols-3 gap-4 md:grid-cols-6">
              {newImages.fields.map((field, index) => (
                <div key={field.id} className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element -- previews of any host */}
                  <img
                    src={field.url}
                    alt={`Preview ${index + 1}`}
                    className="h-20 w-full rounded-lg object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => newImages.remove(index)}
                    aria-label={`Remove image ${index + 1}`}
                    className="absolute -top-2 -right-2 rounded-full bg-red-500 p-1 text-white hover:bg-red-600"
                  >
                    <FiX className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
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
          <Button type="button" variant="outline" onClick={() => router.push("/admin/properties")}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : property ? "Update Property" : "Create Property"}
          </Button>
        </div>
      </form>
    </div>
  );
}
