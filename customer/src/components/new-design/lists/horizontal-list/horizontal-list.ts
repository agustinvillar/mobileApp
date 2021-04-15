import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ListType, HomeListItem, HomeListStore } from '../../../../models/homeList';

@Component({
  selector: 'horizontal-list',
  templateUrl: 'horizontal-list.html'
})
export class HorizontalListComponent {
  readonly dataTypes = ListType;

  @Input('title') title: string;
  @Input('type') type: ListType;
  @Input('listItems') listItems: HomeListItem[] | HomeListStore[];
  @Output() clickAction = new EventEmitter<HomeListItem | HomeListStore>();

  constructor() {}

  emitClick(clicked: HomeListItem | HomeListStore) {
    this.clickAction.emit(clicked);
  }
}
