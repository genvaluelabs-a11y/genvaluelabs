"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { LiquidGlassContainer } from "@/components/ui/LiquidGlassContainer";
import { UiverseTactileButton } from "@/components/ui/UiverseTactileButton";
import {
  labsInquirySchema,
  type LabsInquiryType,
  type LabsInquiryValues,
} from "@/lib/labs-inquiry-schema";
import { cn } from "@/lib/utils";

interface LabsLeadFormProps {
  inquiryType: LabsInquiryType;
  title: string;
  description: string;
}

const inputClass =
  "w-full rounded-xl border border-[#FFF5EB]/15 bg-[#0a0810]/60 px-3 py-2 text-base font-medium text-[#FFF5EB] placeholder:text-[#EACDC2]/50 focus:border-[#FFF5EB]/40 focus:outline-none focus:ring-2 focus:ring-[#FFF5EB]/15";

export function LabsLeadForm({ inquiryType, title, description }: LabsLeadFormProps) {
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LabsInquiryValues>({
    resolver: zodResolver(labsInquirySchema),
    defaultValues: {
      inquiryType,
      fullName: "",
      email: "",
      organization: "",
      teamSize: "",
      message: "",
      website: "",
    },
  });

  const onSubmit = async (data: LabsInquiryValues) => {
    setError(null);
    try {
      const res = await fetch("/api/v1/labs/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          inquiryType,
          teamSize: data.teamSize.trim(),
        }),
      });
      const payload = (await res.json().catch(() => ({}))) as { error?: string; hint?: string };
      if (!res.ok) {
        setError(payload.error ?? "Something went wrong. Try again.");
        return;
      }
      reset();
      setSuccess(true);
    } catch {
      setError("Network error. Check your connection and try again.");
    }
  };

  return (
    <LiquidGlassContainer
      className={cn(
        "labs-liquid-glass rounded-2xl p-6 sm:p-8",
        "border border-[#FFF5EB]/15",
      )}
      options={{
        scale: -132,
        chroma: 8,
        border: 0.08,
        mapBlur: 14,
        blur: 4,
        saturate: 1.35,
        fallbackBlur: 20,
      }}
    >
      <h3 className="text-xl font-semibold text-[#FFF5EB]">{title}</h3>
      <p className="mt-2 text-sm font-medium text-[#EACDC2]">{description}</p>

      {success ? (
        <p className="mt-6 rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 px-4 py-3 text-sm font-medium text-[#FFF5EB]">
          You&rsquo;re on the waitlist! We&rsquo;ve sent a confirmation email to your inbox, and our Labs team will reply within one business day.
        </p>
      ) : (
        <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
          {/* Honeypot field for spam bots */}
          <div className="pointer-events-none absolute h-0 w-0 overflow-hidden opacity-0" aria-hidden="true">
            <label htmlFor={`${inquiryType}-website`}>Website</label>
            <input
              id={`${inquiryType}-website`}
              type="text"
              tabIndex={-1}
              autoComplete="off"
              {...register("website")}
            />
          </div>
          <div>
            <label htmlFor={`${inquiryType}-name`} className="text-sm font-medium text-[#EACDC2]">
              Full name <span className="text-[#B75D69]">*</span>
            </label>
            <input
              id={`${inquiryType}-name`}
              className={cn(inputClass, "mt-1")}
              autoComplete="name"
              aria-invalid={Boolean(errors.fullName)}
              {...register("fullName")}
            />
            {errors.fullName ? (
              <p className="mt-1 text-xs font-medium text-[#B75D69]">{errors.fullName.message}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor={`${inquiryType}-email`} className="text-sm font-medium text-[#EACDC2]">
              Work email <span className="text-[#B75D69]">*</span>
            </label>
            <input
              id={`${inquiryType}-email`}
              type="email"
              className={cn(inputClass, "mt-1")}
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              {...register("email")}
            />
            {errors.email ? (
              <p className="mt-1 text-xs font-medium text-[#B75D69]">{errors.email.message}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor={`${inquiryType}-org`} className="text-sm font-medium text-[#EACDC2]">
              Organization <span className="text-[#B75D69]">*</span>
            </label>
            <input
              id={`${inquiryType}-org`}
              className={cn(inputClass, "mt-1")}
              autoComplete="organization"
              {...register("organization")}
            />
            {errors.organization ? (
              <p className="mt-1 text-xs font-medium text-[#B75D69]">{errors.organization.message}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor={`${inquiryType}-team`} className="text-sm font-medium text-[#EACDC2]">
              Team size
            </label>
            <input
              id={`${inquiryType}-team`}
              className={cn(inputClass, "mt-1")}
              placeholder="e.g. 12 people"
              {...register("teamSize")}
            />
          </div>

          <div>
            <label htmlFor={`${inquiryType}-message`} className="text-sm font-medium text-[#EACDC2]">
              Details <span className="text-[#B75D69]">*</span>
            </label>
            <textarea
              id={`${inquiryType}-message`}
              rows={4}
              className={cn(inputClass, "mt-1 resize-y")}
              {...register("message")}
            />
            {errors.message ? (
              <p className="mt-1 text-xs font-medium text-[#B75D69]">{errors.message.message}</p>
            ) : null}
          </div>

          {error ? (
            <p className="text-sm font-medium text-[#B75D69]" role="alert">
              {error}
            </p>
          ) : null}

          <UiverseTactileButton
            type="submit"
            disabled={isSubmitting}
            fullWidth
            ariaLabel={inquiryType === "bootcamp" ? "Submit bootcamp request" : "Request demo"}
          >
            {isSubmitting ? "Sending…" : inquiryType === "bootcamp" ? "Request bootcamp" : "Request demo"}
          </UiverseTactileButton>
        </form>
      )}
    </LiquidGlassContainer>
  );
}