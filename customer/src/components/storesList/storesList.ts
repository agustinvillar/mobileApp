import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Store } from '../../models/store';

@Component({
  selector: 'storesList',
  templateUrl: 'storesList.html'
})
export class StoresListComponent {
  @Input('stores') stores: Store[] = [];
  @Input('title') title: string = 'restaurantes:';
  @Input('navigation') navigation: number;
  @Output() storeClicked = new EventEmitter<Store>();

  constructor() {}
  
  emit(store: Store) {
    this.storeClicked.emit(store);
  }
}
