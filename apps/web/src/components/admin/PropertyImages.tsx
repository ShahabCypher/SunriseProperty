import { useState } from "react";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useController, useFieldArray, type Control } from "react-hook-form";
import { GripVertical } from "lucide-react";
import { FiImage, FiTrash2 } from "react-icons/fi";
import { cn } from "cn";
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
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const indexOf = (id: UniqueIdentifier) => images.fields.findIndex((field) => field.id === id);
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && over.id !== active.id) images.move(indexOf(active.id), indexOf(over.id));
  };
  // Read out by screen readers; the defaults would read the generated field ids
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up image ${indexOf(active.id) + 1}.`,
    onDragOver: ({ over }) =>
      over ? `Image is over position ${indexOf(over.id) + 1}.` : undefined,
    onDragEnd: ({ over }) =>
      over ? `Image dropped at position ${indexOf(over.id) + 1}.` : undefined,
    onDragCancel: () => "Reordering cancelled.",
  };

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
        <DndContext
          id="property-images"
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={onDragEnd}
          accessibility={{ announcements }}
        >
          <SortableContext items={images.fields} strategy={verticalListSortingStrategy}>
            <ul className="space-y-3" aria-label="Images">
              {images.fields.map((field, index) => (
                <ImageRow
                  key={field.id}
                  id={field.id}
                  control={control}
                  index={index}
                  onMakeCover={() => images.move(index, 0)}
                  onRemove={() => images.remove(index)}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}

      <FormField
        id="property-image-url"
        label="Add image"
        error={urlError ? { message: urlError } : undefined}
        description={`Paste a link to a hosted image (up to ${MAX_IMAGES}). Drag images to reorder them; the first one is the cover.`}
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

// One image: a drag handle and a live preview next to its editable URL
function ImageRow({
  id,
  control,
  index,
  onMakeCover,
  onRemove,
}: {
  id: string;
  control: FormControl;
  index: number;
  onMakeCover: () => void;
  onRemove: () => void;
}) {
  const { field, fieldState } = useController({ control, name: `imageUrls.${index}.url` });
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });
  const [failedUrl, setFailedUrl] = useState("");
  const number = index + 1;
  const failed = field.value !== "" && failedUrl === field.value;

  return (
    <li
      ref={setNodeRef}
      // Rows only move up and down, so the sideways part of the drag is ignored
      style={{ transform: transform ? `translateY(${transform.y}px)` : undefined, transition }}
      className={cn(
        "flex flex-wrap items-center gap-3 rounded-lg border border-gray-200 bg-pure-white p-3 pl-1 sm:flex-nowrap",
        isDragging && "relative z-10 border-main-gold shadow-lg",
      )}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={`Reorder image ${number}`}
        className="-mr-2 flex h-16 w-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-medium-gray hover:bg-light-section-background hover:text-primary-dark focus-visible:ring-2 focus-visible:ring-main-gold focus-visible:outline-none active:cursor-grabbing"
      >
        <GripVertical className="h-5 w-5" aria-hidden="true" />
      </button>
      <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-md bg-light-section-background sm:w-24">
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

      {/* On phones the URL gets its own full-width line below the preview and buttons */}
      <div className="order-last min-w-0 basis-full space-y-1 pl-2 sm:order-none sm:flex-1 sm:basis-0 sm:pl-0">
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
      <div className="ml-auto flex items-center gap-1">
        {index > 0 && (
          <Button type="button" variant="ghost" size="sm" className="px-2" onClick={onMakeCover}>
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
    </li>
  );
}
