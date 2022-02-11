import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DEFAULT_IMG_PLACEHOLDER } from '../../../../providers/constants';
import { HomeListStore } from '../../../../models/homeList';
import { StoreProvider } from '../../../../providers/store/store';
import { Store } from '../../../../models/store';

@Component({
  selector: 'store-card',
  templateUrl: 'store-card.html'
})
export class StoreCardComponent {
  readonly DEFAULT_IMG_PLACEHOLDER = DEFAULT_IMG_PLACEHOLDER;
  readonly STORE_PHOTOS_SIZE: number = 1400;

  @Input('storesLists') storesLists: any;
  @Input('store') store: HomeListStore;
  @Input('list') list: number;
  @Output() storeClicked = new EventEmitter<HomeListStore>();

  public storeFilter: Store;

  constructor(
    public storeProvider: StoreProvider
  ) {

  }

  onImageLoad(e) {
    e.target.className = "background-secondary";
  }

  emit() {
    this.storeClicked.emit(this.store);
  }

  async ngOnInit() {
    if(this.list == 0){
      this.storeFilter = this.storesLists.filter((item) => item.id == this.store.storeId)[0];
      this.getStoreHighestDiscount();
    }
  }
  getStoreHighestDiscount() {
    let highestDiscount = {
      acquirers: [],
      discountPercent: 0,
      issuer: "",
      number: "",
    };
    if (this.storeFilter.cardDiscounts) {
      for (let n = 0; n < this.storeFilter.cardDiscounts.length; n++) {
        const cd = this.storeFilter.cardDiscounts[n];
        highestDiscount.issuer = cd.issuer;
        highestDiscount.discountPercent = cd.discountPercent;
        if (!highestDiscount.acquirers.find(hd => { return hd == cd.acquirer }))
          highestDiscount.acquirers.push(cd.acquirer);
        highestDiscount.number = cd.number;
      }
      this.storeFilter.highestDiscount = highestDiscount;
    }
  }
}
