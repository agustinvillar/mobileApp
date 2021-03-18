import { Component, Input } from '@angular/core';
import { Item } from '../../../../models/item';
import { DEFAULT_IMG_PLACEHOLDER } from '../../../../providers/constants';

@Component({
  selector: 'item-card',
  templateUrl: 'item-card.html'
})
export class ItemCardComponent {  
  readonly DEFAULT_IMG_PLACEHOLDER = DEFAULT_IMG_PLACEHOLDER;
  @Input('item') item: Item;

  constructor() {}

  onImageLoad(e) {
    e.target.className = "background-secondary";
  }
}
