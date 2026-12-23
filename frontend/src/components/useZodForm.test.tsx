/**
 * useZodForm tests
 * ================
 *
 * @hookform/resolvers 3 recognised a zod error by its `errors` list, which
 * zod 4 removed. An invalid field then threw instead of showing its message.
 * These submit a real form, because the types did not catch that.
 */

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { Form, Input } from './Form';
import { useZodForm } from './useZodForm';

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  samples: z.coerce.number().min(1, 'At least one sample is required'),
});

type Values = z.output<typeof schema>;

function SampleForm({ onSubmit }: { onSubmit: (values: Values) => void }) {
  const form = useZodForm(schema, { name: '', samples: '' });

  return (
    <Form form={form} onSubmit={(values) => onSubmit(values)}>
      <Input name="name" label="Name" />
      <Input name="samples" label="Samples" />
      <button type="submit">Save</button>
    </Form>
  );
}

describe('useZodForm', () => {
  it('shows the messages from the schema when fields are invalid', async () => {
    const onSubmit = vi.fn();
    render(<SampleForm onSubmit={onSubmit} />);

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Name is required')).toBeInTheDocument();
    expect(screen.getByText('At least one sample is required')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('passes the converted values to onSubmit', async () => {
    const onSubmit = vi.fn();
    render(<SampleForm onSubmit={onSubmit} />);

    await userEvent.type(screen.getByLabelText('Name'), 'TCGA-BRCA');
    await userEvent.type(screen.getByLabelText('Samples'), '12');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({ name: 'TCGA-BRCA', samples: 12 })
    );
  });
});
