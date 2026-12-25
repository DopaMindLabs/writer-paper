import { dirname, relative, sep, posix } from 'node:path';

// A feature exports its UI at its root. Keep data-only and lazy entry points
// explicit so an import from core cannot accidentally load an entire screen.
const publicSubpaths = new Set(['layers/services', 'settings/services', 'templates/data']);

const resolveSource = (file, source) => {
  const specifier = source?.type === 'TemplateLiteral' && !source.expressions.length
    ? source.quasis[0].value.cooked
    : source?.value;
  if (typeof specifier !== 'string') return '';
  if (specifier.startsWith('@/')) return posix.join('src', specifier.slice(2));
  if (specifier.startsWith('.')) return posix.join(dirname(file), specifier);
  return '';
};

export const featureImports = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      private: 'Import from the public entry point of {{feature}}.',
      shared: 'Shared code must not depend on product features. Move the caller into its feature.',
    },
  },
  create(context) {
    const file = relative(context.cwd, context.filename).split(sep).join('/');
    const shared = file.startsWith('src/shared/')
      && !/\.(test|stories)\.tsx?$/.test(file);
    const check = (node) => {
      const source = node.source ?? node.argument;
      const path = resolveSource(file, source);
      if (!path.startsWith('src/features/')) return;
      const entry = path.slice('src/features/'.length);
      const [feature] = entry.split('/');
      if (file.startsWith('src/features/' + feature + '/')) return;
      if (shared) {
        context.report({ node: source, messageId: 'shared' });
      } else if (entry !== feature && !publicSubpaths.has(entry)) {
        context.report({ node: source, messageId: 'private', data: { feature } });
      }
    };
    return {
      ImportDeclaration: check,
      ExportAllDeclaration: check,
      ExportNamedDeclaration: check,
      ImportExpression: check,
      TSImportType: check,
    };
  },
};
