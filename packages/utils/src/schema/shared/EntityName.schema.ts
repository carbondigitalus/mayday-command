// NPM Modules
import { z } from 'zod';

/**
 * The "create" name field, shared verbatim by organization/business/directory/nonprofit/podcast
 * create forms. Distinct from a Details form's `name` field, which only requires non-empty.
 */
export const entityNameSchema = z
    .string()
    .min(3, 'Name should be at least 3 characters.')
    .max(60, 'Name should be no more than 60 characters.')
    .regex(/^[A-Za-z0-9 ]+$/, 'Name should not include special characters.');
