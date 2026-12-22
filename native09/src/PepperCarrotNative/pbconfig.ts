import { ContentRating, SourceIntents, type ExtensionInfo } from '@paperback/types';
export default {
  version: '0.3.0',
  name: 'Pepper & Carrot (0.9)',
  icon: 'icon.png',
  developers: [{ name: 'Butchxrz', github: 'Butchxrz' }],
  description: 'Official API for the CC BY 4.0 webcomic by David Revoy and contributors. English.',
  contentRating: ContentRating.EVERYONE,
  badges: [],
  capabilities: [SourceIntents.CHAPTER_PROVIDING, SourceIntents.SEARCH_RESULT_PROVIDING]
} satisfies ExtensionInfo;
