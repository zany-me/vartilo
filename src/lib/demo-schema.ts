import { z } from "zod";

export const teamSizes = ["1 to 10", "11 to 50", "51 to 200", "More than 200"] as const;
export const demoLanguages = ["English", "Hinglish"] as const;

export const demoSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your name.").max(100, "Use a shorter name."),
    company: z.string().trim().min(2, "Enter your company name.").max(140, "Use a shorter company name."),
    teamSize: z.enum(teamSizes, { error: "Choose your team size." }),
    phone: z
      .string()
      .trim()
      .max(24, "Enter a valid phone number.")
      .refine((v) => v === "" || (/^\+?[\d\s()-]+$/.test(v) && v.replace(/\D/g, "").length >= 8), "Enter a valid phone number."),
    email: z
      .string()
      .trim()
      .max(200, "Enter a valid email address.")
      .refine((v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), "Enter a valid email address."),
    language: z.enum(demoLanguages, { error: "Choose a language." }),
    website: z.string().max(200).optional(),
  })
  .refine((v) => v.phone !== "" || v.email !== "", {
    path: ["phone"],
    message: "Add a phone number or an email address.",
  });

export type DemoInput = z.input<typeof demoSchema>;
