import { z } from 'zod';
import dayjs from 'dayjs';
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
        'Aadhaar must be exactly 12 digits',
    },
  )
  .refine(
    (v) => {
      const trimmed = (v ?? '').trim().replace(/\s/g, '');

      // Allow empty value since field is optional
      if (trimmed === '') return true;

      // Reject repeated digits like 111111111111
      return !/^(.)\1+$/.test(trimmed);
    },
    {
      message: 'Aadhaar cannot contain the same digit repeated throughout',
    },
  )
  .refine(
    (v) => {
      const trimmed = (v ?? '').trim().replace(/\s/g, '');

      if (trimmed === '') return true;

      return !['123456789012', '012345678901'].includes(trimmed);
    },
    {
      message: 'Invalid Aadhaar number',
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
      .trim()
      .min(1, 'First name is required')
      .max(50, 'First name is too long')
      .regex(
        /^[a-zA-Z\s]+$/,
        'Invalid First name - only letters and spaces are allowed',
      ),
    middleName: z
      .string()
      .trim()
      .min(1, 'Middle name is required')
      .max(50, 'Middle name is too long')
      .regex(
        /^[a-zA-Z\s]+$/,
        'Invalid Middle name - only letters and spaces are allowed',
      )
      .optional(),
    lastName: z
      .string()
      .trim()
      .min(1, 'Last name is required')
      .max(50, 'Last name is too long')
      .regex(
        /^[a-zA-Z\s]+$/,
        'Invalid Last name - only letters and spaces are allowed',
      ),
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

const workerNameSchema = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .max(50, `${label} is too long`)
    .regex(
      /^[a-zA-Z\s]+$/,
      `Invalid ${label} - only letters and spaces are allowed`,
    );

const workerMiddleNameSchema = z
  .string()
  .trim()
  .max(50, 'Middle name is too long')
  .regex(
    /^[a-zA-Z\s]*$/,
    'Invalid Middle name - only letters and spaces are allowed',
  )
  .optional();

const panOptionalSchema = z
  .string()
  .optional()
  .refine(
    (v) => {
      const trimmed = (v ?? '').trim();
      return trimmed === '' || isValidPan(trimmed);
    },
    {
      message: 'PAN must be 5 letters, 4 digits, 1 letter (e.g. ABCDE1234F)',
    },
  );

const pinCodeOptionalSchema = z
  .string()
  .optional()
  .refine(
    (v) => {
      const digits = (v ?? '').replace(/\D/g, '');
      return digits === '' || /^\d{6}$/.test(digits);
    },
    { message: 'Pin code must be exactly 6 digits' },
  );

const ifscOptionalSchema = z
  .string()
  .optional()
  .refine(
    (v) => {
      const trimmed = (v ?? '').replace(/\s/g, '').toUpperCase();
      return trimmed === '' || trimmed.length === 11;
    },
    { message: 'IFSC must be exactly 11 characters, or leave it empty.' },
  );

/** Worker profile – basic details (edit sheet) */
export const updateWorkerBasicDetailsSchema = z.object({
  firstName: workerNameSchema('First name'),
  middleName: workerMiddleNameSchema,
  lastName: workerNameSchema('Last name'),
  email: emailSchema,
  mobile: mobileSchema,
  dob: z
    .any()
    .optional()
    .refine(
      (v) => v == null || !isNaN(new Date(v).getTime()),
      'Invalid date of birth',
    )
    .refine(
      (v) => isWorkerDobAtLeast18(v),
      'Worker must be at least 18 years old',
    ),
  department: z.string().min(1, 'Department is required'),
  designation: z.string().min(1, 'Designation is required'),
  gender: z.enum(['M', 'F']).optional(),
  maritalStatus: z.string().max(20, 'Marital status is too long').optional(),
  hobbies: z.string().trim().max(100, 'Hobbies are too long').optional(),
  bloodGroup: z.string().trim().max(10, 'Blood group is too long').optional(),
  aadhaarNo: aadhaarOptionalSchema,
  panNo: panOptionalSchema,
});
export type UpdateWorkerBasicDetailsFormData = z.infer<
  typeof updateWorkerBasicDetailsSchema
>;

/** Worker profile – current / permanent address (edit sheet) */
export const updateWorkerAddressSchema = z.object({
  houseNo: z.string().trim().max(200, 'Address is too long').optional(),
  city: z.string().trim().max(100, 'City is too long').optional(),
  district: z.string().trim().max(100, 'District is too long').optional(),
  state: z.string().trim().max(100, 'State is too long').optional(),
  pinCode: pinCodeOptionalSchema,
});
export type UpdateWorkerAddressFormData = z.infer<
  typeof updateWorkerAddressSchema
>;

/** Worker profile – bank details (edit sheet) */
export const updateWorkerBankDetailsSchema = z.object({
  bankName: z
    .string()
    .trim()
    .min(1, 'Bank name is required')
    .max(100, 'Bank name is too long'),
  ifsc: ifscOptionalSchema,
  branch: z.string().trim().max(100, 'Branch name is too long').optional(),
  accountNo: z
    .string()
    .trim()
    .max(20, 'Account number is too long')
    .optional(),
  bankAddress: z
    .string()
    .trim()
    .max(200, 'Bank address is too long')
    .optional(),
  state: z.string().trim().max(100, 'State is too long').optional(),
  uan: z
    .string()
    .optional()
    .refine(
      (v) => {
        const digits = (v ?? '').replace(/\D/g, '');
        return digits === '' || /^\d{12}$/.test(digits);
      },
      { message: 'UAN must be exactly 12 digits, or leave it empty.' },
    ),
});
export type UpdateWorkerBankDetailsFormData = z.infer<
  typeof updateWorkerBankDetailsSchema
>;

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

/** Update Client form (admin client details dialog) */
export const updateClientSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(2, 'First name is required')
      .max(50, 'First Name is too long')
      .regex(
        /^[a-zA-Z\s]+$/,
        'Invalid First name - only letters and spaces are allowed',
      ),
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
    isPasswordChanged: z.boolean(),
    password: z.string().optional(),
    confirmPassword: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.isPasswordChanged) return;

    const pwdResult = passwordSchema.safeParse(data.password ?? '');
    if (!pwdResult.success) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: pwdResult.error.errors[0]?.message ?? 'Invalid password',
        path: ['password'],
      });
    }

    if (!data.confirmPassword?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Confirm password is required',
        path: ['confirmPassword'],
      });
    } else if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Passwords do not match',
        path: ['confirmPassword'],
      });
    }
  });
export type UpdateClientFormData = z.infer<typeof updateClientSchema>;

/** Update Branch form */
export const updateBranchSchema = z.object({
  branchName: z
    .string()
    .trim()
    .min(1, 'Branch is required')
    .max(100, 'Branch is too long')
    .regex(/^[a-zA-Z0-9\s&.,()'-]+$/, 'Branch contains invalid characters')
    .refine((v) => !/^\d+$/.test(v), {
      message: 'Branch cannot contain only numbers',
    }),
  email: emailSchema,
  mobile: mobileSchema,
  gstNo: optionalGstSchema,
  industry: z
    .string()
    .min(4, 'Industry is required')
    .max(100, 'Industry is too long'),
  pinCode: pinCodeSchema,
  state: z.string().min(1, 'State is required'),
  city: z.string().min(1, 'City/Area is required'),
  address: z
    .string()
    .min(4, 'Address is required')
    .max(100, 'Address is too long')
    .optional(),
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
export type ForgotPasswordEmailFormData = z.infer<
  typeof forgotPasswordEmailSchema
>;

export const forgotPasswordMobileSchema = z.object({
  userName: mobileSchema,
});
export type ForgotPasswordMobileFormData = z.infer<
  typeof forgotPasswordMobileSchema
>;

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
    company: z.string().trim().min(1, 'Company is required'),
    branch: z.string().trim().min(1, 'Please select a branch'),
    jobType: z.string().min(1, 'Job type is required'),
    jobTitle: z
      .string()
      .min(1, 'Job title is required')
      .max(100, 'Job title is too long')
      .regex(/^[a-zA-Z\s]+$/, 'Job title can only contain letters and spaces'),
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
    minSalary: z.coerce
      .number()
      .int('Salary must be a whole number')
      .min(0, 'Minimum salary must be 0 or more')
      .max(9999999, 'Salary cannot exceed 7 digits'),

    maxSalary: z.coerce
      .number()
      .int('Salary must be a whole number')
      .min(0, 'Maximum salary must be 0 or more')
      .max(9999999, 'Salary cannot exceed 7 digits'),
    vacancy: z.coerce
      .number()
      .min(0, 'Vacancy must be 0 or more')
      .max(999, 'Vacancy cannot exceed 3 digits'),
    experience: z.string().min(1, 'Experience is required'),
    jobStatus: z.string().min(1, 'Job status is required'),
    address: z
      .string()
      .min(5, 'Address is required')
      .max(200, 'Address is too long'),
    skills: z
      .string()
      .trim()
      .min(4, 'Skills are required')
      .max(200, 'Skills are too long')
      .refine((v) => /[a-zA-Z]/.test(v), {
        message: 'Skills must contain letters',
      })
      .refine((v) => !/^\d+$/.test(v), {
        message: 'Skills cannot be only numbers',
      }),
    qualification: z
      .string()
      .trim()
      .min(2, 'Qualification is required')
      .max(200, 'Qualification is too long')
      .refine((v) => !/^\d+$/.test(v), {
        message: 'Qualification cannot contain only numbers',
      }),
    jobDescription: z.string().optional(),
    contactName: z
      .string()
      .trim()
      .min(2, 'Recruiter name is required')
      .max(50, 'Recruiter Name is too long')
      .regex(
        /^[a-zA-Z\s]+$/,
        'Invalid First name - only letters and spaces are allowed',
      ),
    contactMobile: mobileSchema,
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
  })
  .refine((data) => data.branch.trim().length > 0, {
    message: 'Please select a branch',
    path: ['branch'],
  })
  .refine(
    (data) =>
      data.branch.trim().length === 0 || data.address.trim().length >= 5,
    {
      message: 'Please select a branch to fill address',
      path: ['address'],
    },
  );
export type JobFormData = z.infer<typeof jobFormSchema>;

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
    .trim()
    .min(2, 'Contractor Name is required')
    .max(50, 'Contractor Name is too long')
    .regex(
      /^[a-zA-Z\s]+$/,
      'Invalid Contractor Name - only letters and spaces are allowed',
    ),
  panNo: panSchema,
  email: emailSchema,
  mobile:mobileSchema,
  contactMobile: mobileSchema,
  contactName: z
     .string()
    .trim()
    .min(2, 'Contact Name is required')
    .max(50, 'Contact Name is too long')
    .regex(
      /^[a-zA-Z\s]+$/,
      'Invalid Contact Name - only letters and spaces are allowed',
    ),
  gst: gstRequiredSchema,
  address: z
    .string()
    .min(1, 'Address is required')
    .max(200, 'Address is too long')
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


export const pushNotificationSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(100, 'Title cannot exceed 100 characters')
    .refine((v) => /[a-zA-Z0-9]/.test(v), {
      message: 'Title must contain letters or numbers',
    })
    .refine((v) => !/^\d+$/.test(v), {
      message: 'Title cannot contain only numbers',
    }),
  message: z
    .string()
    .trim()
    .min(10, 'Message must be at least 10 characters')
    .max(300, 'Message cannot exceed 500 characters')
    .refine((v) => /[a-zA-Z]/.test(v), {
      message: 'Message must contain letters',
    })
    .refine((v) => !/^\d+$/.test(v), {
      message: 'Message cannot contain only numbers',
    }),
});
export type PushNotificationFormData = z.infer<typeof pushNotificationSchema>;

/** Share workers – WhatsApp interview details */
export const shareWorkersWhatsAppSchema = z.object({
  jobId: z.string().trim().min(1, 'Job is required'),
  contact: mobileSchema,
  address: z
    .string()
    .trim()
    .min(5, 'Address must be at least 5 characters')
    .max(200, 'Address cannot exceed 200 characters'),
});
export type ShareWorkersWhatsAppFormData = z.infer<
  typeof shareWorkersWhatsAppSchema
>;

/** Share workers date: current month and next month only */
export function getShareWorkerDateRange() {
  const minDate = dayjs().startOf('month');
  const maxDate = dayjs().add(1, 'month').endOf('month');
  return { minDate, maxDate };
}

export function disableShareWorkerDate(current: dayjs.Dayjs | null): boolean {
  if (!current) return false;
  const { minDate, maxDate } = getShareWorkerDateRange();
  return current.isBefore(minDate, 'day') || current.isAfter(maxDate, 'day');
}

export function isShareWorkerDateValid(
  date: dayjs.Dayjs | null | undefined,
): boolean {
  if (!date) return false;
  return !disableShareWorkerDate(date);
}

/** Profile photo upload limits (JPEG/PNG only, single image, 4MB max). */
export const PROFILE_IMAGE_MAX_SIZE = 4 * 1024 * 1024;
export const PROFILE_IMAGE_ACCEPT = 'image/jpeg,image/png,.jpg,.jpeg,.png';
const PROFILE_IMAGE_TYPES = new Set(['image/jpeg', 'image/png']);
const PROFILE_IMAGE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png']);

export function validateProfileImage(
  file: File,
): { success: true } | { success: false; message: string } {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  const typeOk =
    PROFILE_IMAGE_TYPES.has(file.type) || PROFILE_IMAGE_EXTENSIONS.has(ext);
  if (!typeOk) {
    return {
      success: false,
      message: 'Only JPEG and PNG images are allowed.',
    };
  }
  if (file.size > PROFILE_IMAGE_MAX_SIZE) {
    return {
      success: false,
      message: 'Image must be 4MB or smaller.',
    };
  }
  return { success: true };
}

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

/** Disables DOB dates for workers under 18 (same rule as Add Worker). */
export const disabledDate = (current: dayjs.Dayjs | null): boolean => {
  if (!current) return false;
  return current.isAfter(dayjs().subtract(18, 'year'), 'day');
};

export function isWorkerDobAtLeast18(
  dob: Date | string | null | undefined,
): boolean {
  if (dob == null) return true;
  const parsed = dayjs(dob);
  if (!parsed.isValid()) return false;
  return !parsed.isAfter(dayjs().subtract(18, 'year'), 'day');
}

const grievanceDateSchema = (label: string) =>
  z
    .string()
    .min(1, `${label} is required`)
    .refine((v) => dayjs(v, 'YYYY-MM-DD', true).isValid(), `Invalid ${label.toLowerCase()}`)
    .refine(
      (v) => !dayjs(v).isAfter(dayjs(), 'day'),
      `${label} cannot be in the future`,
    );

/** Privacy Policy – Annexure-2 grievance complaint form */
export const grievanceComplaintSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name is required')
    .max(50, 'Name is too long')
    .regex(
      /^[a-zA-Z\s]+$/,
      'Invalid name - only letters and spaces are allowed',
    ),
  email: emailSchema,
  contactNumber: mobileSchema,
  address: z
    .string()
    .trim()
    .min(5, 'Address must be at least 5 characters')
    .max(200, 'Address is too long'),
  filedBy: z
    .enum(['', 'Self', 'Legal heir'])
    .refine((v) => v !== '', {
      message: 'Please select who is filing',
    }),
  dateOfIncident: grievanceDateSchema('Date of incident'),
  natureOfGrievance: z
    .string()
    .trim()
    .min(3, 'Nature of grievance is required')
    .max(200, 'Nature of grievance is too long'),
  descriptionOfGrievance: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(2000, 'Description is too long'),
  supportingEvidence: z
    .string()
    .trim()
    .max(2000, 'Supporting evidence description is too long')
    .optional(),
  desiredOutcome: z
    .string()
    .trim()
    .min(10, 'Desired outcome must be at least 10 characters')
    .max(2000, 'Desired outcome is too long'),
  communicationContact: z
    .string()
    .trim()
    .min(5, 'Contact details for communication are required')
    .max(200, 'Contact details are too long'),
  declaration: z.boolean().refine((v) => v === true, {
    message: 'You must accept the declaration to submit',
  }),
  signature: z
    .string()
    .trim()
    .min(2, 'Signature is required')
    .max(100, 'Signature is too long'),
  signatureDate: grievanceDateSchema('Date'),
});
export type GrievanceComplaintFormInput = z.input<typeof grievanceComplaintSchema>;
export type GrievanceComplaintFormData = z.output<typeof grievanceComplaintSchema>;

export const grievanceComplaintDefaultValues: GrievanceComplaintFormInput = {
  fullName: '',
  email: '',
  contactNumber: '',
  address: '',
  filedBy: '',
  dateOfIncident: '',
  natureOfGrievance: '',
  descriptionOfGrievance: '',
  supportingEvidence: '',
  desiredOutcome: '',
  communicationContact: '',
  declaration: false,
  signature: '',
  signatureDate: '',
};
