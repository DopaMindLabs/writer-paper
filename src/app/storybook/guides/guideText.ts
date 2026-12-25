import { storyNameFromExport, toId } from 'storybook/internal/csf';

interface ScreenStories {
  default: { title: string };
  [story: string]: { title?: string; args?: { screen?: string } };
}

const files = import.meta.glob<ScreenStories>('../screens/*.stories.tsx', { eager: true });

/** The Storybook address of each screen, by the name of its HTML file. */
export const screenStories = new Map(Object.values(files).flatMap(({ default: meta, ...stories }) => (
  Object.entries(stories).map(([key, story]) => [
    story.args?.screen ?? key, `?path=/story/${toId(meta.title, storyNameFromExport(key))}`,
  ] as const)
)));

/** The guides are plain Markdown, so they read well on GitHub. Inside Storybook their links go to stories. */
export const guideText = (markdown: string) => markdown
  .replace(/\]\(\.\.\/screens\/html\/([\w-]+)\.html\)/g, (link, screen: string) => {
    const story = screenStories.get(screen);
    return story ? `](${story})` : link;
  })
  .replace(/\]\(\.\/([\w-]+)\.md\)/g, '](?path=/docs/guides-$1--docs)');
