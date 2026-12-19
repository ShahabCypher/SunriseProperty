import type { ReactNode } from "react";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";

type Props = {
  id: string;
  label: ReactNode;
  error?: { message?: string };
  description?: ReactNode;
  className?: string;
  children: ReactNode;
};

// Label, control and error message laid out the same way in every form
export function FormField({ id, label, error, description, className, children }: Props) {
  return (
    <Field data-invalid={!!error} className={className}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {children}
      {description && !error && <FieldDescription>{description}</FieldDescription>}
      <FieldError errors={[error]} />
    </Field>
  );
}
