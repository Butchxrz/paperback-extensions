import {Form,Section,ToggleRow,type FormSectionElement} from '@paperback/types';
const KEY='mangadexDataSaver';
export function dataSaver():boolean{return Application.getState(KEY)===true}
export class MangaDexSettings extends Form {
  override getSections():FormSectionElement<unknown>[]{
    return [Section({id:'reading',header:'Reading'},[
      ToggleRow('dataSaver',{title:'Data saver (smaller images)',value:dataSaver(),onValueChange:Application.Selector(this as MangaDexSettings,'setDataSaver')})
    ])];
  }
  async setDataSaver(value:boolean):Promise<void>{Application.setState(value,KEY)}
}
