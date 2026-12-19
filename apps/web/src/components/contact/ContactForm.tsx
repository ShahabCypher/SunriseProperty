"use client";

import { useEffect, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { FiSend } from "react-icons/fi";
import { inquirySchema } from "@sunrise/shared";
import { getErrorMessage } from "@/lib/errors";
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

const INTERESTS = [
  { value: "villa", label: "Luxury Villa" },
  { value: "penthouse", label: "Penthouse" },
  { value: "mansion", label: "Mansion" },
  { value: "beachfront", label: "Beachfront Property" },
  { value: "investment", label: "Investment Property" },
];

const fieldClass = "h-12 rounded-xl border-2 border-gray-200 px-4 text-base md:text-base";

type Props = {
  // Set when arriving from a property's "Schedule Viewing" / "Request Info"
  subject?: string;
  property?: { id: string; name: string };
};

export function ContactForm({ subject = "", property }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const empty = { name: "", email: "", phone: "", subject: "", message: "", propertyInterest: "" };
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(inquirySchema), defaultValues: { ...empty, subject } });

  useEffect(() => {
    if (subject) ref.current?.scrollIntoView({ behavior: "smooth" });
  }, [subject]);

  const onSubmit = handleSubmit(async (values) => {
    try {
      await inquiryService.submit({ ...values, property: property?.id });
      toast.success("Thank you! Your message has been sent.", {
        description: "We'll get back to you within 2 hours.",
      });
      reset(empty);
    } catch (error) {
      toast.error(getErrorMessage(error, "We couldn't send your message. Please try again."));
    }
  });

  return (
    <div
      ref={ref}
      id="contact-form"
      className="order-2 scroll-mt-24 rounded-2xl bg-pure-white p-6 shadow-[0_0_10px_rgba(0,0,0,0.1)] sm:p-8 lg:p-10"
    >
      <h2 className="mb-6 font-display text-2xl font-bold text-primary-dark sm:mb-8 sm:text-3xl lg:text-4xl">
        Send us a Message
      </h2>

      {property && (
        <p className="mb-6 text-sm text-medium-gray sm:text-base">
          About: <span className="font-semibold text-primary-dark">{property.name}</span>
        </p>
      )}

      <form onSubmit={onSubmit} noValidate className="space-y-6 sm:space-y-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
          <FormField id="contact-name" label="Full Name *" error={errors.name}>
            <Input
              id="contact-name"
              autoComplete="name"
              placeholder="Your full name"
              aria-invalid={!!errors.name}
              className={fieldClass}
              {...register("name")}
            />
          </FormField>
          <FormField id="contact-email" label="Email *" error={errors.email}>
            <Input
              id="contact-email"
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
                    {INTERESTS.map(({ value, label }) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </FormField>
        </div>

        <FormField id="contact-subject" label="Subject *" error={errors.subject}>
          <Input
            id="contact-subject"
            placeholder="How can we help you?"
            aria-invalid={!!errors.subject}
            className={fieldClass}
            {...register("subject")}
          />
        </FormField>

        <FormField id="contact-message" label="Message *" error={errors.message}>
          <Textarea
            id="contact-message"
            rows={5}
            placeholder="Tell us about your property requirements..."
            aria-invalid={!!errors.message}
            className="min-h-32 rounded-xl border-2 border-gray-200 px-4 py-3 text-base md:text-base"
            {...register("message")}
          />
        </FormField>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-14 w-full rounded-xl bg-gradient-to-r from-main-gold to-dark-gold text-base font-semibold transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl lg:text-lg"
        >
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
