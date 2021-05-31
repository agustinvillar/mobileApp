import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Store } from '../../models/store';
import { User } from '../../models/user';
import { UserProvider } from '../../providers/user/user';

@Component({
  selector: 'storesList',
  templateUrl: 'storesList.html'
})
export class StoresListComponent {
  @Input('stores') stores: Store[] = [];
  @Input('title') title: string = 'Restaurantes';
  @Input('navigation') navigation: number;
  @Output() storeClicked = new EventEmitter<Store>();
  user: User;

  constructor(private userProvider: UserProvider) {
    this.user = this.userProvider.getCurrentUser();
  }

  ngAfterViewInit() {
    this.getStoreHighestDiscount();
  }

  emit(store: Store) {
    this.storeClicked.emit(store);
  }

  getStoreHighestDiscount() {
    for (let i = 0; i < this.stores.length; i++) {
      const store = this.stores[i];
      let highestDiscount = {
        acquirer: "",
        discountPercent: 0,
        issuer: "",
        number: "",
      };
      if (store.cardDiscounts) {
        for (let n = 0; n < store.cardDiscounts.length; n++) {
          const cardDiscount = store.cardDiscounts[n];
          if (Number(cardDiscount.discountPercent) >= Number(highestDiscount.discountPercent)) {
            highestDiscount = cardDiscount;
          }
        }
        store.highestDiscounts = store.cardDiscounts.filter((d => { return d.discountPercent == highestDiscount.discountPercent }));
      }
    }
  }
}
