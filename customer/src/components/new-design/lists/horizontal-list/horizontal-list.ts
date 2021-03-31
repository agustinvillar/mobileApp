import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Item } from '../../../../models/item';
import { Store } from '../../../../models/store';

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
  @Output() clickAction = new EventEmitter<Item | Store>();

  constructor() {}

  emitClick(clicked: Item | Store) {
    this.clickAction.emit(clicked);
  }
}
