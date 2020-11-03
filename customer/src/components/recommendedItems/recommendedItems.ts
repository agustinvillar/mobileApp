import { Component, Input } from '@angular/core';
import { Events } from 'ionic-angular';
import { Item } from '../../models/item';
import { Store } from '../../models/store';
import { DEFAULT_IMG_PLACEHOLDER } from '../../providers/constants';

@Component({
  selector: 'recommendedItems',
  templateUrl: 'recommendedItems.html'
})
export class RecommendedItemsComponent {
  @Input('store') store: Store;
  @Input('recommendedItems') recommendedItems: Array<Item> = [];
  @Input('mainTitle') mainTitle: string;
  @Input('showPrice') showPrice: boolean = false;
  @Input('showStore') showStore: boolean = false;
  @Input('isTA') isTA: boolean = false;

  readonly DEFAULT_IMG_PLACEHOLDER = DEFAULT_IMG_PLACEHOLDER;

  constructor(public events: Events) {}

  onImageLoad(e) {
    e.target.className = "background-secondary";
  }

  clickAction(item: Item) {
    this.events.publish('recommendedItemClick', item);
  }

  getPromotionsForItemCategory(categoryId){
    let cat = this.store.categoryStore.find(c => c.id == categoryId);
    return cat;
  }
}
