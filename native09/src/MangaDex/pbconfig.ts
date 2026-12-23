import {ContentRating,SourceIntents,type ExtensionInfo} from '@paperback/types';
export default {
  name:'MangaDex',version:'0.6.0',icon:'icon.png',
  developers:[{name:'Butchxrz',github:'Butchxrz'}],
  description:'Independent, noncommercial client for the MangaDex public API. English, safe-rated titles; credits retained.',
  contentRating:ContentRating.EVERYONE,badges:[],
  capabilities:[SourceIntents.CHAPTER_PROVIDING,SourceIntents.SEARCH_RESULT_PROVIDING,SourceIntents.DISCOVER_SECTION_PROVIDING,SourceIntents.SETTINGS_FORM_PROVIDING]
} satisfies ExtensionInfo;
