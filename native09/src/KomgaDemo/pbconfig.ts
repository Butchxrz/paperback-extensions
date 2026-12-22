import { ContentRating, SourceIntents, type ExtensionInfo } from '@paperback/types';
export default {
  version: '0.4.0', name: 'Komga Demo Library', icon: 'icon.png',
  developers: [{name:'Butchxrz',github:'Butchxrz'}],
  description: 'Read-only catalogue of the official Komga public demonstration server.',
  contentRating: ContentRating.EVERYONE, badges: [],
  capabilities: [SourceIntents.CHAPTER_PROVIDING,SourceIntents.SEARCH_RESULT_PROVIDING,SourceIntents.DISCOVER_SECTION_PROVIDING]
} satisfies ExtensionInfo;
