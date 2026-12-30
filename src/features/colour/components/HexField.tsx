import { useState } from 'react';
import { TextField } from '@dopamindlabs/writer-ui/TextField';

export interface HexFieldProps {
  colour: string;
  onChange: (colour: string) => void;
}

/** Accepts a colour once it is complete. Key it by colour so outside changes reset the text. */
export const HexField = ({ colour, onChange }: HexFieldProps) => {
  const [text, type] = useState(colour.toUpperCase());
  const valid = /^#[0-9a-f]{6}$/i.test(text);
  const apply = () => { if (valid) onChange(text.toLowerCase()); };
  return (
    <TextField
      aria-label="Hex"
      aria-invalid={!valid}
      spellCheck={false}
      maxLength={7}
      value={text}
      onValueChange={type}
      onBlur={apply}
      onKeyDown={(event) => { if (event.key === 'Enter') apply(); }}
      className="h-[var(--hit)] w-[76px] py-0 aria-invalid:border-ink"
    />
  );
};
