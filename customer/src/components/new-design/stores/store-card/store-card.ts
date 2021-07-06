import { Component, EventEmitter, Input, Output } from '@angular/core';
import { HomeListStore } from '../../../../models/homeList';
import { DEFAULT_IMG_PLACEHOLDER } from '../../../../providers/constants';


@Component({
  selector: 'store-card',
  templateUrl: 'store-card.html'
})
export class StoreCardComponent {  
  readonly DEFAULT_IMG_PLACEHOLDER = DEFAULT_IMG_PLACEHOLDER;
  readonly STORE_PHOTOS_SIZE: number = 1400;

  @Input('store') store: HomeListStore;
  @Output() storeClicked = new EventEmitter<HomeListStore>();

  constructor() {}

  onImageLoad(e) {
    e.target.className = "background-secondary";
  }

  emit() {
    this.storeClicked.emit(this.store);
  }
}
