import { Component, Input } from '@angular/core';
import { Item } from '../../../../models/item';

enum dataTypes {
  'items' = 'items',
  'stores' = 'stores'
}

@Component({
  selector: 'horizontal-list',
  templateUrl: 'horizontal-list.html'
})
export class HorizontalListComponent {
  readonly dataTypes = dataTypes;

  @Input('title') title: string;
  @Input('type') type: dataTypes;
  @Input('listItems') listItems: any;

  constructor() {}

  clickAction(item: Item) {

  }
}
