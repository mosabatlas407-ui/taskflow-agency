import { z } from "zod";

export const loginSchema = z
  .object({
    email: z
      .string()
      .trim()
      .min(1, "Email is required")
      .max(254, "Email is too long")
      .email("Please enter a valid email address")
      .transform((v) => v.toLowerCase()),
    password: z
      .string()
      .min(1, "Password is required")
      .max(128, "Password is too long"),
  })
  .strict();

export const signupSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters")
      .max(80, "Full name must be under 80 characters"),
    email: z
      .string()
      .trim()
      .min(1, "Email is required")
      .max(254, "Email is too long")
      .email("Please enter a valid email address")
      .transform((v) => v.toLowerCase()),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(72, "Password must be 72 characters or fewer")
      .regex(/[A-Za-z]/, "Password must include at least one letter")
      .regex(/[0-9]/, "Password must include at least one number"),
    jobTitle: z
      .string()
      .trim()
      .max(80, "Job title must be under 80 characters")
      .optional(),
    department: z
      .string()
      .trim()
      .max(60, "Department must be under 60 characters")
      .optional(),
  })
  .strict();

export const createProjectSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Project name must be at least 2 characters")
      .max(100, "Project name must be under 100 characters"),
    clientName: z
      .string()
      .trim()
      .min(2, "Client name must be at least 2 characters")
      .max(100, "Client name must be under 100 characters"),
    clientIndustry: z
      .string()
      .trim()
      .min(2, "Industry must be at least 2 characters")
      .max(80, "Industry must be under 80 characters")
      .default("Digital Marketing"),
    description: z
      .string()
      .trim()
      .min(5, "Please provide a brief project description")
      .max(1000, "Description must be under 1000 characters"),
    memberIds: z
      .array(z.string().trim().min(1).max(64))
      .max(50, "Too many project members selected")
      .optional()
      .default([]),
  })
  .strict();

export const updateProjectSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Project name must be at least 2 characters")
      .max(100, "Project name must be under 100 characters")
      .optional(),
    clientName: z
      .string()
      .trim()
      .min(2, "Client name must be at least 2 characters")
      .max(100, "Client name must be under 100 characters")
      .optional(),
    clientIndustry: z
      .string()
      .trim()
      .min(2, "Industry must be at least 2 characters")
      .max(80, "Industry must be under 80 characters")
      .optional(),
    description: z
      .string()
      .trim()
      .min(5, "Description must be at least 5 characters")
      .max(1000, "Description must be under 1000 characters")
      .optional(),
    memberIds: z
      .array(z.string().trim().min(1).max(64))
      .max(50, "Too many project members selected")
      .optional(),
  })
  .strict();

export const taskStatusEnum = z.enum(["TODO", "IN_PROGRESS", "REVIEW", "DONE"]);
export const taskPriorityEnum = z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]);

const dateStringSchema = z
  .string()
  .min(1, "Due date is required")
  .max(40, "Invalid due date format")
  .refine((val) => !Number.isNaN(Date.parse(val)), "Invalid due date format");

export const createTaskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Task title must be at least 2 characters")
      .max(140, "Task title must be under 140 characters"),
    description: z
      .string()
      .trim()
      .max(2000, "Description must be under 2000 characters")
      .optional()
      .default(""),
    projectId: z.string().min(1, "Project is required").max(64),
    assigneeId: z.string().min(1, "Assignee is required").max(64).optional(),
    priority: taskPriorityEnum.default("MEDIUM"),
    status: taskStatusEnum.default("TODO"),
    dueDate: dateStringSchema,
  })
  .strict();

export const updateTaskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Task title must be at least 2 characters")
      .max(140, "Task title must be under 140 characters")
      .optional(),
    description: z
      .string()
      .trim()
      .max(2000, "Description must be under 2000 characters")
      .optional(),
    projectId: z.string().min(1).max(64).optional(),
    assigneeId: z.string().min(1).max(64).optional(),
    priority: taskPriorityEnum.optional(),
    status: taskStatusEnum.optional(),
    dueDate: dateStringSchema.optional(),
  })
  .strict();

export function getZodValidationError(error: z.ZodError): {
  message: string;
  fieldErrors: Record<string, string[] | undefined>;
} {
  const flattened = z.flattenError(error);
  const firstMessage =
    error.issues[0]?.message || flattened.formErrors[0] || "Validation failed";
  return {
    message: firstMessage,
    fieldErrors: flattened.fieldErrors as Record<string, string[] | undefined>,
  };
}

export function parseDueDate(value: string): Date {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(`${value}T12:00:00.000Z`);
  }
  return new Date(value);
}
