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
  @Input('options') options: {
    mainTitle?: string,
    showPrice?: boolean,
    showStore?: boolean,
    isTA?: boolean
  } = {
    mainTitle: '',
    showPrice: false,
    showStore: false,
    isTA: false
  };

  readonly DEFAULT_IMG_PLACEHOLDER = DEFAULT_IMG_PLACEHOLDER;

  constructor(public events: Events) {}

  async ngOnInit() {
    if (!this.store) return;
    this.recommendedItems.forEach(recommended => {
      recommended.categoryStore = this.getPromotionsForItemCategory(recommended.categoryId);
    });
  }

  onImageLoad(e) {
    e.target.className = "background-secondary";
  }

  clickAction(item: Item) {
    this.events.publish('recommendedItemClick', item);
  }

  getPromotionsForItemCategory(categoryId) {
    return this.store.categoryStore.find(c => c.id == categoryId);
  }
}
