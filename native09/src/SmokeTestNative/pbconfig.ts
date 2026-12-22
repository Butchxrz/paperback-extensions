import { ContentRating, SourceIntents, type ExtensionInfo } from '@paperback/types';
export default {
  version: '0.3.0',
  name: 'Paperback Smoke Test (0.9)',
  icon: 'icon.png',
  developers: [{ name: 'Butchxrz', github: 'Butchxrz' }],
  description: 'Native synthetic installation and reading test.',
  contentRating: ContentRating.EVERYONE,
  badges: [],
  capabilities: [SourceIntents.CHAPTER_PROVIDING, SourceIntents.SEARCH_RESULT_PROVIDING]
} satisfies ExtensionInfo;
