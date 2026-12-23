/** Preserve the literal labels of a control's option table in display order. */
export const optionNames = <Options extends object>(options: Options) => {
  const names: Extract<keyof Options, string>[] = [];
  for (const name in options) {
    if (Object.hasOwn(options, name)) names.push(name);
  }
  return names;
};
