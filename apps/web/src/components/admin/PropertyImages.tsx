import { useState } from "react";
import { useController, useFieldArray, type Control } from "react-hook-form";
import { FiImage, FiTrash2 } from "react-icons/fi";
import { getImageSrc } from "@/lib/image";
import { FormField } from "@/components/FormField";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import type { PropertyFormValues } from "./property-form";

const MAX_IMAGES = 10;

type FormControl = Control<PropertyFormValues>;

// The property's images in display order; the first one is the cover
export function PropertyImages({ control }: { control: FormControl }) {
  const images = useFieldArray({ control, name: "imageUrls" });
  const [urlInput, setUrlInput] = useState("");
  const [urlError, setUrlError] = useState("");

  const addImage = () => {
    const url = urlInput.trim();
    if (!url) return;
    let protocol = "";
    try {
      protocol = new URL(url).protocol;
    } catch {
      // handled below
    }
    if (protocol !== "http:" && protocol !== "https:") {
      setUrlError("Enter a full image URL starting with https://");
      return;
    }
    if (images.fields.length >= MAX_IMAGES) {
      setUrlError(`A property can have at most ${MAX_IMAGES} images`);
      return;
    }
    images.append({ url }, { shouldFocus: false });
    setUrlInput("");
    setUrlError("");
  };

  return (
    <>
      {images.fields.length > 0 && (
        <ul className="space-y-3" aria-label="Images">
          {images.fields.map((field, index) => (
            <ImageRow
              key={field.id}
              control={control}
              index={index}
              onMakeCover={() => images.move(index, 0)}
              onRemove={() => images.remove(index)}
            />
          ))}
        </ul>
      )}

      <FormField
        id="property-image-url"
        label="Add image"
        error={urlError ? { message: urlError } : undefined}
        description={`Paste a link to a hosted image (up to ${MAX_IMAGES}). The first image is the cover.`}
      >
        <div className="flex gap-2">
          <Input
            id="property-image-url"
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              e.preventDefault();
              addImage();
            }}
            placeholder="https://example.com/image.jpg"
            aria-invalid={!!urlError}
          />
          <Button type="button" onClick={addImage}>
            Add
          </Button>
        </div>
      </FormField>
    </>
  );
}

// One image: a live preview next to its editable URL
function ImageRow({
  control,
  index,
  onMakeCover,
  onRemove,
}: {
  control: FormControl;
  index: number;
  onMakeCover: () => void;
  onRemove: () => void;
}) {
  const { field, fieldState } = useController({ control, name: `imageUrls.${index}.url` });
  const [failedUrl, setFailedUrl] = useState("");
  const number = index + 1;
  const failed = field.value !== "" && failedUrl === field.value;

  return (
    <li className="flex items-start gap-3 rounded-lg border border-gray-200 bg-pure-white p-3">
      <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-md bg-light-section-background">
        {field.value && !failed ? (
          // eslint-disable-next-line @next/next/no-img-element -- images come from any host
          <img
            src={getImageSrc(field.value)}
            alt={`Preview of image ${number}`}
            draggable={false}
            onError={() => setFailedUrl(field.value)}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-medium-gray">
            <FiImage className="h-6 w-6" aria-hidden="true" />
          </span>
        )}
        {index === 0 && (
          <span className="absolute inset-x-0 bottom-0 bg-main-gold text-center text-xs font-medium text-primary-dark">
            Cover
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row">
        <div className="min-w-0 flex-1 space-y-1">
          <Input
            {...field}
            type="url"
            aria-label={`Image ${number} URL`}
            aria-invalid={fieldState.invalid}
            placeholder="https://example.com/image.jpg"
          />
          <FieldError errors={[fieldState.error]} />
          {failed && !fieldState.error && (
            <p role="status" className="text-xs text-medium-gray">
              No image loads from this link. Check the URL.
            </p>
          )}
        </div>
        <div className="flex items-center justify-end gap-1 sm:h-9">
          {index > 0 && (
            <Button type="button" variant="ghost" size="sm" onClick={onMakeCover}>
              Make cover
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onRemove}
            aria-label={`Remove image ${number}`}
            className="text-red-600 hover:bg-red-50 hover:text-red-700"
          >
            <FiTrash2 />
          </Button>
        </div>
      </div>
    </li>
  );
}
