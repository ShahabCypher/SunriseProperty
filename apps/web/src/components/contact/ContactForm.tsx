"use client";

import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { FiSend } from "react-icons/fi";
import { PROPERTY_TYPES, inquirySchema } from "@sunrise/shared";
import { capitalize } from "@/lib/format";
import { useAuth } from "@/stores/auth";
import { getErrorMessage } from "@/lib/errors";
import { CONTACT } from "@/lib/site";
import { inquiryService } from "@/services/inquiries";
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

const fieldClass = "h-12 rounded-xl border-2 border-gray-200 px-4 text-base md:text-base";

function Required({ children }: { children: string }) {
  return (
    <>
      {children} <span aria-hidden="true">*</span>
    </>
  );
}

type Props = {
  // Set when arriving from a property's "Schedule Viewing" / "Request Info"
  subject?: string;
  property?: { id: string; name: string };
};

export function ContactForm({ subject = "", property }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const user = useAuth((s) => s.user);
  // The listing this message is about; cleared once that message is sent
  const [linkedProperty, setLinkedProperty] = useState(property);
  const empty = { name: "", email: "", phone: "", subject: "", message: "", propertyInterest: "" };
  const {
    register,
    control,
    handleSubmit,
    reset,
    getValues,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(inquirySchema), defaultValues: { ...empty, subject } });

  // Signed-in visitors don't retype who they are; anything they already typed wins
  useEffect(() => {
    if (!user) return;
    if (!getValues("name")) setValue("name", user.name);
    if (!getValues("email")) setValue("email", user.email);
  }, [user, getValues, setValue]);

  useEffect(() => {
    if (subject) ref.current?.scrollIntoView({ behavior: "smooth" });
  }, [subject]);

  const onSubmit = handleSubmit(async (values) => {
    try {
      await inquiryService.submit({ ...values, property: linkedProperty?.id });
      toast.success("Thank you! Your message has been sent.", {
        description: `We'll get back to you ${CONTACT.replyTime}.`,
      });
      reset({ ...empty, name: user?.name ?? "", email: user?.email ?? "" });
      setLinkedProperty(undefined);
    } catch (error) {
      toast.error(getErrorMessage(error, "We couldn't send your message. Please try again."));
    }
  });

  return (
    <div
      ref={ref}
      id="contact-form"
      className="scroll-mt-24 rounded-2xl bg-pure-white p-6 shadow-[0_0_10px_rgba(0,0,0,0.1)] sm:p-8 lg:p-10"
    >
      <h2 className="mb-6 font-display text-2xl font-bold text-primary-dark sm:mb-8 sm:text-3xl lg:text-4xl">
        Send us a Message
      </h2>

      {linkedProperty && (
        <p className="mb-4 text-sm text-medium-gray sm:text-base">
          About: <span className="font-semibold text-primary-dark">{linkedProperty.name}</span>
        </p>
      )}
      <p className="mb-6 text-sm text-medium-gray">
        Fields marked <span aria-hidden="true">*</span>
        <span className="sr-only">as required</span> are required.
      </p>

      <form onSubmit={onSubmit} noValidate className="space-y-6 sm:space-y-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
          <FormField id="contact-name" label={<Required>Full Name</Required>} error={errors.name}>
            <Input
              id="contact-name"
              aria-required="true"
              autoComplete="name"
              placeholder="Your full name"
              aria-invalid={!!errors.name}
              className={fieldClass}
              {...register("name")}
            />
          </FormField>
          <FormField id="contact-email" label={<Required>Email</Required>} error={errors.email}>
            <Input
              id="contact-email"
              aria-required="true"
              type="email"
              autoComplete="email"
              placeholder="your.email@example.com"
              aria-invalid={!!errors.email}
              className={fieldClass}
              {...register("email")}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
          <FormField id="contact-phone" label="Phone" error={errors.phone}>
            <Input
              id="contact-phone"
              type="tel"
              autoComplete="tel"
              placeholder="+1 (555) 123-4567"
              aria-invalid={!!errors.phone}
              className={fieldClass}
              {...register("phone")}
            />
          </FormField>
          <FormField
            id="contact-propertyInterest"
            label="Property Interest"
            error={errors.propertyInterest}
          >
            <Controller
              control={control}
              name="propertyInterest"
              render={({ field }) => (
                <Select value={(field.value as string) ?? ""} onValueChange={field.onChange}>
                  <SelectTrigger
                    id="contact-propertyInterest"
                    className={`${fieldClass} h-12! w-full`}
                  >
                    <SelectValue placeholder="Select property type" />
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

        <FormField id="contact-subject" label={<Required>Subject</Required>} error={errors.subject}>
          <Input
            id="contact-subject"
            aria-required="true"
            placeholder="How can we help you?"
            aria-invalid={!!errors.subject}
            className={fieldClass}
            {...register("subject")}
          />
        </FormField>

        <FormField id="contact-message" label={<Required>Message</Required>} error={errors.message}>
          <Textarea
            id="contact-message"
            aria-required="true"
            rows={5}
            placeholder="Tell us about your property requirements..."
            aria-invalid={!!errors.message}
            className="min-h-32 rounded-xl border-2 border-gray-200 px-4 py-3 text-base md:text-base"
            {...register("message")}
          />
        </FormField>

        <Button type="submit" disabled={isSubmitting} size="xl" className="w-full">
          {isSubmitting ? (
            "Sending..."
          ) : (
            <>
              <FiSend className="h-5 w-5" /> Send Message
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
