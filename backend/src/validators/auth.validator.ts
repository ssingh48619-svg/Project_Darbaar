import { z } from "zod";

export const strongPasswordSchema = z
  .string()
  .min(12, "Password must be at least 12 characters long")
  .max(128, "Password cannot exceed 128 characters")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[0-9]/, "Password must contain at least one digit")
  .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character");

// Note: Public registration NEVER trusts or assigns elevated roles.
export const RegisterSchema = z.object({
  body: z
    .object({
      fullName: z.string().min(2, "Full name must have at least 2 characters").max(120).optional(),
      firstName: z.string().max(60).optional(),
      lastName: z.string().max(60).optional(),
      email: z.string().email("Invalid email address format"),
      password: strongPasswordSchema,
      phone: z.string().max(30).optional(),
      preferredCurrency: z.string().max(10).optional(),
    })
    .strict(),
});

export const LoginSchema = z.object({
  body: z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
  }),
});

export const VerifyOtpSchema = z.object({
  body: z.object({
    email: z.string().email("Invalid email address"),
    otp: z.string().trim().regex(/^\d{6}$/, "OTP must be a valid 6-digit code"),
  }),
});

export const ResendOtpSchema = z.object({
  body: z.object({
    email: z.string().email("Invalid email address"),
  }),
});

export const ForgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().email("Invalid email address"),
  }),
});

export const ResetPasswordSchema = z.object({
  body: z.object({
    email: z.string().email("Invalid email address"),
    token: z.string().trim().min(32, "Valid reset token is required"),
    password: strongPasswordSchema,
  }),
});

export const UpdatePermissionsSchema = z.object({
  body: z
    .object({
      role: z.enum(["client", "dealer", "advisor", "admin"]).optional(),
      isKycVerified: z.boolean().optional(),
    })
    .strict()
    .refine(
      (data) => data.role !== undefined || data.isKycVerified !== undefined,
      "At least one permission field (role or isKycVerified) must be supplied"
    ),
});

export const UpdateProfileSchema = z.object({
  body: z
    .object({
      fullName: z.string().trim().min(2, "Full name must have at least 2 characters").max(120).optional(),
      phone: z.string().trim().max(30).optional(),
      country: z.string().trim().max(80).optional(),
      preferredCurrency: z
        .enum(["USD", "GBP", "EUR", "CHF", "AED", "INR", "SGD", "HKD"])
        .optional(),
      preferredSalon: z
        .enum(["Geneva", "London", "New York", "Singapore", "Mumbai", "Dubai"])
        .optional(),
    })
    .strict()
    .refine(
      (data) => Object.keys(data).length > 0,
      "At least one permitted profile field must be provided"
    ),
});
