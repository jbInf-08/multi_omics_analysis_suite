/**
 * useZodForm
 * ==========
 *
 * Lives outside Form.tsx so that module exports only components. React Fast
 * Refresh cannot update a module that mixes component and non-component
 * exports, and react-refresh/only-export-components flags it.
 */

import {
  useForm,
  FieldValues,
  type DefaultValues,
} from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { ZodType } from 'zod';

// Hook for creating forms with zod validation. TInput is what the fields hold
// and TOutput is what onSubmit receives. They differ when the schema converts
// values, e.g. z.coerce.number().
export function useZodForm<TInput extends FieldValues, TOutput = TInput>(
  schema: ZodType<TOutput, TInput>,
  defaultValues?: Partial<TInput>
) {
  return useForm<TInput, unknown, TOutput>({
    resolver: zodResolver(schema),
    defaultValues: defaultValues as DefaultValues<TInput> | undefined,
    mode: 'onBlur',
  });
}
