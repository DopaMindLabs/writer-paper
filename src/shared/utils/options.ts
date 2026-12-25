export const hasOption = <Options extends object>(options: Options, name: string): name is keyof Options & string =>
  Object.hasOwn(options, name);

/** Preserve the literal labels of a control's option table in display order. */
export const optionNames = <Options extends object>(options: Options) => {
  const names: Extract<keyof Options, string>[] = [];
  for (const name in options) {
    if (hasOption(options, name)) names.push(name);
  }
  return names;
};
