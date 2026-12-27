export type PaperErrorCode =
  | 'INVALID_DOCUMENT'
  | 'INVALID_CHANGE'
  | 'INVALID_OPTION'
  | 'READ_ONLY'
  | 'EXPORT_FAILED'
  | 'RENDER_FAILED';

export class PaperError extends Error {
  constructor(
    public readonly code: PaperErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'PaperError';
  }
}

export const check: (value: unknown, code: PaperErrorCode, message: string) => asserts value = (
  value,
  code,
  message,
) => {
  if (!value) throw new PaperError(code, message);
};
