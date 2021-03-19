import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DEFAULT_IMG_PLACEHOLDER } from '../../../../providers/constants';
import { Item } from '../../../../models/item';

@Component({
  selector: 'item-card',
  templateUrl: 'item-card.html'
})
export class ItemCardComponent {  
  readonly DEFAULT_IMG_PLACEHOLDER = DEFAULT_IMG_PLACEHOLDER;
  @Input('item') item: Item;
  @Output() itemClicked = new EventEmitter<Item>();

  constructor() {}

  onImageLoad(e) {
    e.target.className = "background-secondary";
  }

  emit() {
    this.itemClicked.emit(this.item);
  }
}
