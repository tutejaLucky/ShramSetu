import { z } from 'zod';

// ─── Reusable field schemas ─────────────────────────────────────────────
const emailSchema = z
  .string()
  .min(1, 'Email is required')
  .email('Please enter a valid email address');

const mobileSchema = z
  .string()
  .nonempty('Mobile number is required')
  .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number');

const panSchema = z
  .string()
  .min(1, 'PAN number is required')
  .regex(
    /^[A-Za-z]{5}[0-9]{4}[A-Za-z]{1}$/,
    'PAN must be 5 letters, 4 digits, 1 letter (e.g. ABCDE1234F)',
  );

const websiteSchema = z
  .string()
  .min(1, 'Website is required')
  .url('Please enter a valid URL (e.g. https://example.com)');

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(32, 'Password must be at most 32 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/\d/, 'Password must contain at least one number')
  .regex(
    /[^A-Za-z0-9]/,
    'Password must contain at least one special character',
  );

const pinCodeSchema = z.string().regex(/^\d{6}$/, 'Pin code must be 6 digits');

/** Indian GSTIN: 2 digits (state) + 5 letters + 4 digits + 1 letter (PAN) + 3 alphanumeric (entity + Z/digit + check digit) = 15 chars */
const optionalGstSchema = z
  .string()
  .optional()
  .refine(
    (v) =>
      v == null ||
      v === '' ||
      /^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z0-9][A-Z0-9][A-Z0-9]$/i.test(
        String(v).trim(),
      ),
    'Invalid GST format',
  );

/**
 * Validates Indian PAN (Permanent Account Number).
 * Format: 5 letters + 4 digits + 1 letter (e.g. ABCDE1234F).
 * Returns true for empty string (optional field) or when format is valid.
 */
export function isValidPan(pan: string | undefined | null): boolean {
  if (pan == null) return true;
  const trimmed = pan.trim().toUpperCase().replace(/\s/g, '');
  if (trimmed === '') return true;
  return /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(trimmed);
}

/**
 * Validates Aadhaar number: exactly 12 digits, only digits, and not the disallowed test number.
 * Use everywhere Aadhaar is accepted or validated.
 */
export function isValidAadhaar(
  aadhaarNumber: string | undefined | null,
): boolean {
  if (aadhaarNumber == null) return false;
  const reg = /^\d+$/;
  const disallowedAadhaar = '123412341234';
  const uid = aadhaarNumber.trim().replace(/\s+/g, '');

  // Check if Aadhaar number is 12 digits and contains only digits
  if (uid.length === 12 && reg.test(uid)) {
    if (disallowedAadhaar === uid) {
      return false;
    } else {
      return true;
    }
  } else {
    return false;
  }
}

/** Aadhaar: optional. When provided, must pass isValidAadhaar (12 digits only, not disallowed). */
const aadhaarOptionalSchema = z
  .string()
  .optional()
  .refine(
    (v) => {
      const trimmed = (v ?? '').trim().replace(/\s/g, '');
      return trimmed === '' || isValidAadhaar(v ?? '');
    },
    {
      message:
        'Aadhaar must be exactly 12 digits and cannot be the disallowed test number',
    },
  );

// ─── Form schemas ───────────────────────────────────────────────────────

/** HSN: optional array. When provided, each item must be 2, 4, 6 or 8 digits. */
const hsnArrayOptionalSchema = z
  .array(z.string())
  .optional()
  .refine(
    (arr) => {
      if (!arr || arr.length === 0) return true;
      const nonEmpty = arr
        .map((s) => s.trim().replace(/\s/g, ''))
        .filter(Boolean);
      return nonEmpty.every(
        (d) => /^\d+$/.test(d) && [2, 4, 6, 8].includes(d.length),
      );
    },
    { message: 'Each HSN must be 2, 4, 6 or 8 digits' },
  );

/** SSC: optional array. When provided, each item max 20 chars, alphanumeric, / and -. */
const sscArrayOptionalSchema = z
  .array(z.string())
  .optional()
  .refine(
    (arr) => {
      if (!arr || arr.length === 0) return true;
      const nonEmpty = arr.map((s) => s.trim()).filter(Boolean);
      return nonEmpty.every(
        (s) => s.length <= 20 && /^[A-Za-z0-9\/\-]+$/.test(s),
      );
    },
    {
      message:
        'Each SSC must be at most 20 characters (letters, numbers, / and -)',
    },
  );

/** Add Company form */
export const addCompanySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Company name must be at least 2 characters')
    .max(100, 'Company name cannot exceed 30 characters')
    .regex(/^[a-zA-Z0-9\s&.,'-]+$/, 'Invalid company name')
    .refine((v) => !/^\d+$/.test(v), {
      message: 'Company name cannot contain only numbers',
    })
    .refine((v) => /^[a-zA-Z0-9]/.test(v), {
      message: 'Company name must start with a letter or number',
    }),
  brandName: z
    .string()
    .trim()
    .min(1, 'Brand name is required')
    .min(2, 'Brand name must be at least 2 characters')
    .max(30, 'Brand name cannot exceed 100 characters')
    .regex(/^[a-zA-Z0-9]/, {
      message: 'Brand name must start with a letter or number',
    })
    .regex(/^[a-zA-Z0-9\s&.,'!()-]+$/, {
      message: 'Brand name contains unsupported characters',
    })
    .refine((v) => !/\s{2,}/.test(v), {
      message: 'Multiple consecutive spaces are not allowed',
    })
    .refine((v) => /[a-zA-Z]/.test(v), {
      message: 'Brand name must contain at least one letter',
    })
    .refine((v) => !/^\d+$/.test(v), {
      message: 'Brand name cannot contain only numbers',
    })
    .refine((v) => !/[<>]/.test(v), {
      message: 'Invalid characters in brand name',
    })
    .optional(),
  email: emailSchema,
  mobile: mobileSchema,
  contactName: z
    .string()
    .trim()
    .min(2, 'Contact name is required')
    .max(50, 'Name is too long')
    .regex(
      /^[a-zA-Z\s]+$/,
      'Invalid contact name - only letters and spaces are allowed',
    ),
  panNo: panSchema,
  website: websiteSchema,
  hsn: hsnArrayOptionalSchema,
  ssc: sscArrayOptionalSchema,
});
export type AddCompanyFormData = z.infer<typeof addCompanySchema>;

/** Update Company form */
export const updateCompanySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Company name must be at least 2 characters')
    .max(100, 'Company name cannot exceed 100 characters')
    .regex(/^[a-zA-Z0-9\s&.,'-]+$/, 'Invalid company name')
    .refine((v) => !/^\d+$/.test(v), {
      message: 'Company name cannot contain only numbers',
    })
    .refine((v) => /^[a-zA-Z0-9]/.test(v), {
      message: 'Company name must start with a letter or number',
    }),
  brandName: z
    .string()
    .trim()
    .min(1, 'Brand name is required')
    .min(2, 'Brand name must be at least 2 characters')
    .max(30, 'Brand name cannot exceed 30 characters')
    .regex(/^[a-zA-Z0-9]/, {
      message: 'Brand name must start with a letter or number',
    })
    .regex(/^[a-zA-Z0-9\s&.,'!()-]+$/, {
      message: 'Brand name contains unsupported characters',
    })
    .refine((v) => !/\s{2,}/.test(v), {
      message: 'Multiple consecutive spaces are not allowed',
    })
    .refine((v) => /[a-zA-Z]/.test(v), {
      message: 'Brand name must contain at least one letter',
    })
    .refine((v) => !/^\d+$/.test(v), {
      message: 'Brand name cannot contain only numbers',
    })
    .refine((v) => !/[<>]/.test(v), {
      message: 'Invalid characters in brand name',
    })
    .optional(),
  email: emailSchema,
  mobile: mobileSchema,
  contactName: z
    .string()
    .trim()
    .min(1, 'Contact name is required')
    .max(50, 'Name is too long')
    .regex(
      /^[a-zA-Z\s]+$/,
      'Invalid contact name - only letters and spaces are allowed',
    ),
  panNo: panSchema,
  website: websiteSchema,
  hsn: hsnArrayOptionalSchema,
  ssc: sscArrayOptionalSchema,
});
export type UpdateCompanyFormData = z.infer<typeof updateCompanySchema>;

/** Add Worker form */
export const addWorkerSchema = z
  .object({
    firstName: z
      .string()
      .min(1, 'First name is required')
      .max(100, 'First name is too long'),
    middleName: z.string().max(100).optional(),
    lastName: z
      .string()
      .min(1, 'Last name is required')
      .max(100, 'Last name is too long'),
    email: emailSchema,
    dob: z
      .any()
      .refine(
        (v) => v != null && !isNaN(new Date(v).getTime()),
        'Date of birth is required',
      ),
    department: z.string().min(1, 'Department is required'),
    designation: z.string().min(1, 'Designation is required'),
    mobile: mobileSchema,
    gender: z.enum(['M', 'F'], { required_error: 'Gender is required' }),
    aadhaarNo: aadhaarOptionalSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Confirm password is required'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });
export type AddWorkerFormData = z.infer<typeof addWorkerSchema>;

/** Add Client form */
export const addClientSchema = z.object({
  branch: z.string().min(1, 'Please select a branch'),
  firstName: z
   .string()
    .trim()
    .min(2, 'First name is required')
    .max(50, 'First Name is too long')
    .regex(
      /^[a-zA-Z\s]+$/,
      'Invalid First name - only letters and spaces are allowed',
    ),
  middleName: z.string().max(50).optional(),
  lastName: z
    .string()
    .trim()
    .min(2, 'Last name is required')
    .max(50, 'Last Name is too long')
    .regex(
      /^[a-zA-Z\s]+$/,
      'Invalid Last name - only letters and spaces are allowed',
    ),
  email: emailSchema,
  mobile: mobileSchema,
  password: passwordSchema,
});
export type AddClientFormData = z.infer<typeof addClientSchema>;

/** Update Branch form */
export const updateBranchSchema = z.object({
  branchName: z
    .string()
    .min(1, 'Branch name is required')
    .max(200, 'Branch name is too long'),
  email: emailSchema,
  mobile: mobileSchema,
  gstNo: optionalGstSchema,
  industry: z.string().min(1, 'Industry is required'),
  pinCode: pinCodeSchema,
  state: z.string().min(1, 'State is required'),
  city: z.string().min(1, 'City/Area is required'),
  address: z.string().max(500, 'Address is too long').optional(),
});
export type UpdateBranchFormData = z.infer<typeof updateBranchSchema>;

/** Login form */
export const loginSchema = z.object({
  userName: z.string().min(1, 'Email or mobile is required'),
  password: z.string().min(1, 'Password is required'),
});
export type LoginFormData = z.infer<typeof loginSchema>;

export const loginEmailSchema = z.object({
  userName: emailSchema,
  password: z.string().min(1, 'Password is required'),
});
export type LoginEmailFormData = z.infer<typeof loginEmailSchema>;

export const loginMobileSchema = z.object({
  userName: mobileSchema,
  password: z.string().min(1, 'Password is required'),
});
export type LoginMobileFormData = z.infer<typeof loginMobileSchema>;

/** Change/Set password form */
export const changePasswordSchema = z
  .object({
    oldPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'Password must be 8–16 characters')
      .max(16, 'Password must be 8–16 characters')
      .regex(/[A-Z]/, 'At least one uppercase letter')
      .regex(/\d/, 'At least one number')
      .regex(/[^A-Za-z0-9]/, 'At least one special character'),
    confirmPassword: z.string().min(1, 'Confirm password is required'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'New password and confirm password do not match',
    path: ['confirmPassword'],
  });
export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;

/** Forgot password: email or phone (userName) */
export const forgotPasswordSchema = z.object({
  userName: z.string().min(1, 'Email or phone is required'),
});
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

export const forgotPasswordEmailSchema = z.object({
  userName: emailSchema,
});
export type ForgotPasswordEmailFormData = z.infer<typeof forgotPasswordEmailSchema>;

export const forgotPasswordMobileSchema = z.object({
  userName: mobileSchema,
});
export type ForgotPasswordMobileFormData = z.infer<typeof forgotPasswordMobileSchema>;

/** OTP: 4–8 digits (adjust length as per backend) */
export const otpSchema = z
  .string()
  .min(4, 'OTP must be at least 4 digits')
  .max(8, 'OTP must be at most 8 digits')
  .regex(/^\d+$/, 'OTP must contain only digits');

/** Forgot password: new password + confirm (after OTP) */
export const forgotPasswordNewPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(8, 'Password must be 8–16 characters')
      .max(16, 'Password must be 8–16 characters')
      .regex(/[A-Z]/, 'At least one uppercase letter')
      .regex(/\d/, 'At least one number')
      .regex(/[^A-Za-z0-9]/, 'At least one special character'),
    confirmPassword: z.string().min(1, 'Confirm password is required'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'New password and confirm password do not match',
    path: ['confirmPassword'],
  });
export type ForgotPasswordNewPasswordFormData = z.infer<
  typeof forgotPasswordNewPasswordSchema
>;

/** Reset password (from email link): token + new password */
export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, 'Reset link is invalid or expired'),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, 'Confirm password is required'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

/** Job form (Add/Edit) */
export const jobFormSchema = z
  .object({
    company: z.string().min(1, 'Company is required'),
    branch: z.string().min(1, 'Branch is required'),
    jobType: z.string().min(1, 'Job type is required'),
    jobTitle: z
      .string()
      .min(1, 'Job title is required')
      .max(200, 'Job title is too long'),
    jobLocationUrl: z
      .string()
      .optional()
      .refine(
        (v) =>
          v == null ||
          v.trim() === '' ||
          z.string().url().safeParse(v.trim()).success,
        {
          message:
            'Job Location URL must be a valid URL (e.g. https://maps.google.com/...)',
        },
      ),
    department: z.string().min(1, 'Department is required'),
    designation: z.string().min(1, 'Designation is required'),
    minSalary: z.number().min(0, 'Minimum salary must be 0 or more'),
    maxSalary: z.number().min(0, 'Maximum salary must be 0 or more'),
    vacancy: z.number().min(0, 'Vacancy must be 0 or more'),
    experience: z.string().min(1, 'Experience is required'),
    jobStatus: z.string().min(1, 'Job status is required'),
    address: z.string().min(1, 'Address is required'),
    skills: z.string().min(1, 'Skills are required'),
    qualification: z.string().min(1, 'Qualification is required'),
    jobDescription: z.string().optional(),
    facilities: z
      .array(
        z.object({
          facility: z.enum(['Bus', 'Canteen']),
          paid: z.enum(['yes', 'no']),
          provided: z.enum(['yes', 'no']),
        }),
      )
      .min(1, 'At least one facility is required'),
  })
  .refine((data) => data.maxSalary >= data.minSalary, {
    message: 'Maximum salary must be greater than or equal to minimum salary',
    path: ['maxSalary'],
  });
export type JobFormData = z.infer<typeof jobFormSchema>;

/** Contact mobile: 10 digits, required */
const contactMobileSchema = z
  .string()
  .min(1, 'Contact mobile is required')
  .regex(/^[0-9]{10}$/, 'Contact mobile must be exactly 10 digits')
  .transform((s) => s.trim());

/** GST: 15-char Indian GSTIN, required */
const gstRequiredSchema = z
  .string()
  .min(1, 'GST is required')
  .regex(
    /^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z0-9][A-Z0-9][A-Z0-9]$/i,
    'Invalid GST format (e.g. 27AABCU9603R1ZM)',
  )
  .transform((s) => s.trim().toUpperCase());

/** Contractor form (add / update) – all fields mandatory including contactName, contactMobile, gst, address */
export const contractorSchema = z.object({
  name: z
    .string()
    .min(1, 'Contractor name is required')
    .max(200, 'Name is too long')
    .transform((s) => s.trim()),
  panNo: panSchema,
  email: emailSchema,
  mobile: z
    .string()
    .min(1, 'Contractor mobile is required')
    .regex(/^[0-9]{10}$/, 'Contractor mobile must be exactly 10 digits')
    .transform((s) => s.trim()),
  contactMobile: contactMobileSchema,
  contactName: z
    .string()
    .min(1, 'Contact name is required')
    .max(200, 'Name is too long')
    .transform((s) => s.trim()),
  gst: gstRequiredSchema,
  address: z
    .string()
    .min(1, 'Address is required')
    .max(500, 'Address is too long')
    .transform((s) => s.trim()),
});
export type ContractorFormData = z.infer<typeof contractorSchema>;

/** Master: Department / Designation name */
export const addDepartmentSchema = z.object({
  name: z
    .string()
    .min(1, 'Department name is required')
    .max(200, 'Department name is too long')
    .transform((s) => s.trim()),
});
export const addDesignationSchema = z.object({
  name: z
    .string()
    .min(1, 'Designation name is required')
    .max(200, 'Designation name is too long')
    .transform((s) => s.trim()),
});

/** Helper: run a schema and return first error message or null */
export function validateForm<T>(
  schema: z.ZodSchema<T>,
  data: unknown,
): { success: true; data: T } | { success: false; message: string } {
  const result = schema.safeParse(data);
  if (result.success) return { success: true, data: result.data };
  const first = result.error.flatten().fieldErrors;
  const firstKey = Object.keys(first)[0];
  const msg = firstKey && first[firstKey as keyof typeof first]?.[0];
  return { success: false, message: (msg as string) || 'Invalid data' };
}
