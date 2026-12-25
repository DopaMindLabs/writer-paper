import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { Install } from './Install';

it('offers browser instructions if an installation request fails', async () => {
  const prompt = vi.fn().mockRejectedValue(new Error('Unavailable'));
  render(<Install installed={false} prompt={prompt} status="ready"/>);
  await userEvent.click(screen.getByRole('button', {name: 'Install Writer Paper'}));
  expect(prompt).toHaveBeenCalledOnce();
  expect(await screen.findByRole('alert')).toHaveTextContent('browser menu');
  await userEvent.click(screen.getByText('How to install'));
  expect(screen.getByText(/On iPhone/)).toBeVisible();
});

it('keeps installed sessions open while an update waits', () => {
  render(<Install installed status="update"/>);
  expect(screen.getByRole('status')).toHaveTextContent('Update ready');
  expect(screen.getByText(/Close all Writer Paper tabs/)).toBeVisible();
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
  expect(screen.queryByText('How to install')).not.toBeInTheDocument();
});
