"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Controller,
  useFieldArray,
  useForm,
  useWatch,
  type FieldErrors,
  type FieldPath,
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
  type PropertyStatus,
} from "@sunrise/shared";
import { capitalize, statusLabel } from "@/lib/format";
import { useAuth } from "@/stores/auth";
import { confirmLeave, useLeaveGuard } from "@/stores/leave-guard";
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
import {
  formPath,
  invalidFields,
  toFormValues,
  toPayload,
  withCommas,
  type PropertyFormValues,
} from "./property-form";
import { LocationPicker } from "./LocationPickerLazy";
import { PropertyImages } from "./PropertyImages";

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
    setFocus,
    setValue,
    formState: { errors, isSubmitting, submitCount, isDirty },
  } = useForm<PropertyFormValues>({ resolver, defaultValues: toFormValues(property) });
  const features = useFieldArray({ control, name: "features" });

  const [featureInput, setFeatureInput] = useState("");

  // Ask before links, logout or closing the tab throw away unsaved edits
  const unsaved = isDirty && !save.isSuccess;
  useEffect(() => {
    if (!unsaved) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    useLeaveGuard.setState({ dirty: true });
    window.addEventListener("beforeunload", warn);
    return () => {
      useLeaveGuard.setState({ dirty: false, leave: null });
      window.removeEventListener("beforeunload", warn);
    };
  }, [unsaved]);

  // Back to where Edit was clicked: the view page marks its link, anything else is the list with its filters
  const leave = () => {
    const fromView = new URLSearchParams(window.location.search).get("from") === "view";
    router.push(
      property && fromView
        ? `/admin/properties/${property._id}/view`
        : `/admin/properties${sessionStorage.getItem("admin-properties-list") ?? ""}`,
    );
  };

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

  // A new listing gets its status from the button used; an existing one from the Status field
  const submitAs = (newStatus: PropertyStatus) =>
    handleSubmit(async (values) => {
      const status = property ? values.status : newStatus;
      let saved;
      try {
        saved = await save.mutateAsync({
          id: property?._id,
          payload: toPayload({ ...values, status }, isAdmin),
        });
      } catch {
        return; // the mutation already showed the error
      }
      toast.success(
        property
          ? "Property updated"
          : status === "off-market"
            ? "Draft saved. Only staff can see it."
            : "Property published",
      );
      router.push(`/admin/properties/${saved?._id ?? property?._id}/view`);
    });

  const [latitude, longitude] = useWatch({
    control,
    name: ["location.latitude", "location.longitude"],
  });
  // The map follows typed coordinates, so a swapped latitude/longitude is caught before saving
  const lat = Number(latitude);
  const lng = Number(longitude);
  const hasCoords =
    latitude.trim() !== "" &&
    longitude.trim() !== "" &&
    Math.abs(lat) <= 90 &&
    Math.abs(lng) <= 180;
  const pickLocation = (pickedLat: number, pickedLng: number) => {
    const options = { shouldDirty: true, shouldValidate: submitCount > 0 };
    // Six decimals is about 10 cm
    setValue("location.latitude", String(Number(pickedLat.toFixed(6))), options);
    setValue("location.longitude", String(Number(pickedLng.toFixed(6))), options);
  };
  const featureError = errors.features?.find?.((f) => f?.value)?.value;
  const invalid = submitCount > 0 ? invalidFields(errors) : [];
  const focusField = (path: string) => {
    // Features are added through one box, which isn't a form field itself
    if (path.startsWith("features")) document.getElementById("property-feature")?.focus();
    else setFocus(path as FieldPath<PropertyFormValues>);
  };

  return (
    <div className="surface p-4 sm:p-6">
      <form
        onSubmit={submitAs("available")}
        noValidate
        className="space-y-8 [&_input]:scroll-my-32 [&_textarea]:scroll-my-32"
      >
        <div className={section}>
          <h2 className={heading}>Basic Information</h2>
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
              className="max-h-96 min-h-32"
              {...register("description")}
            />
          </FormField>
        </div>

        <div className={section}>
          <h2 className={heading}>Price Information</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-[2fr_1fr]">
            <FormField id="property-price" label="Price *" error={errors.price?.amount}>
              <Input
                id="property-price"
                inputMode="decimal"
                placeholder="e.g. 2,500,000"
                aria-invalid={!!errors.price?.amount}
                {...register("price.amount", {
                  onBlur: (e) =>
                    setValue("price.amount", withCommas(e.target.value), { shouldDirty: true }),
                })}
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
          <h2 className={heading}>Location</h2>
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
          <LocationPicker position={hasCoords ? [lat, lng] : null} onPick={pickLocation} />
          <p className="text-sm text-medium-gray">
            Click the map to place the pin, or drag it. You can also type the coordinates.
          </p>
        </div>

        <div className={section}>
          <h2 className={heading}>Property Details</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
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
                          {item === "sqm" ? "Square meters" : "Square feet"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormField
              id="property-buildYear"
              label="Build Year *"
              error={errors.details?.buildYear}
            >
              <Input
                id="property-buildYear"
                type="number"
                placeholder="YYYY"
                aria-invalid={!!errors.details?.buildYear}
                {...register("details.buildYear")}
              />
            </FormField>
            {property && (
              <FormField
                id="property-status"
                label="Status"
                description="Off market homes are drafts: only staff can see them."
              >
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
                            {statusLabel(status)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </FormField>
            )}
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
          <h2 className={heading}>Images</h2>

          <PropertyImages control={control} />
        </div>

        <div className="sticky bottom-0 z-10 -mx-4 -mb-4 rounded-b-2xl border-t border-gray-200 bg-pure-white p-4 sm:-mx-6 sm:-mb-6 sm:px-6">
          {invalid.length > 0 && (
            <div
              role="alert"
              className="mb-3 flex max-h-24 flex-wrap items-center gap-x-3 gap-y-1 overflow-y-auto text-sm text-red-700"
            >
              <span className="font-medium">To save, fix:</span>
              {invalid.map(({ path, label }) => (
                <button
                  key={path}
                  type="button"
                  onClick={() => focusField(path)}
                  className="py-1 underline underline-offset-4 hover:text-red-900"
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          <div className="flex flex-wrap justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => confirmLeave(leave)}>
              Cancel
            </Button>
            {!property && (
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={submitAs("off-market")}
              >
                Save as draft
              </Button>
            )}
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : property ? "Save changes" : "Publish"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
