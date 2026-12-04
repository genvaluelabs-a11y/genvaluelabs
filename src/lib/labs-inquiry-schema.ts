import { z } from "zod";

export const labsInquiryTypes = ["bootcamp", "demo"] as const;

export type LabsInquiryType = (typeof labsInquiryTypes)[number];

export const labsInquirySchema = z.object({
  inquiryType: z.enum(labsInquiryTypes),
  fullName: z.string().min(2, "Enter your full name"),
  email: z.string().email("Enter a valid work email"),
  organization: z.string().min(2, "Enter your company or team name"),
  teamSize: z.string().max(40),
  message: z.string().min(10, "Tell us a bit more about what you need"),
  /** Hidden honeypot field; bots that auto-fill it are silently dropped. */
  website: z.string().max(200).optional(),
});

export type LabsInquiryValues = z.infer<typeof labsInquirySchema>;