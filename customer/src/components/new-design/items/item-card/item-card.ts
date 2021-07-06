import { Component, EventEmitter, Input, Output } from '@angular/core';
import { HomeListItem } from '../../../../models/homeList';
import { DEFAULT_IMG_PLACEHOLDER } from '../../../../providers/constants';

@Component({
  selector: 'item-card',
  templateUrl: 'item-card.html'
})
export class ItemCardComponent {  
  readonly DEFAULT_IMG_PLACEHOLDER = DEFAULT_IMG_PLACEHOLDER;
  @Input('item') item: HomeListItem;
  @Output() itemClicked = new EventEmitter<HomeListItem>();

  constructor() {}

  onImageLoad(e) {
    e.target.className = "background-secondary";
  }

  emit() {
    this.itemClicked.emit(this.item);
  }
}
