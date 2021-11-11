import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Store } from '../../models/store';
import { User } from '../../models/user';
import { UserProvider } from '../../providers/user/user';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { PromoCards } from '../../providers/enums';

@Component({
  selector: 'storesList',
  templateUrl: 'storesList.html'
})
export class StoresListComponent {
  @Input('stores') stores: Store[] = [];
  @Input('title') title: string = 'Restaurantes';
  @Input('navigation') navigation: number;
  @Output() storeClicked = new EventEmitter<Store>();
  readonly promoCards = Object.values(PromoCards);
  user: User;

  constructor(
    private userProvider: UserProvider,
    public analyticsProvider: AnalyticsProvider
  ) {
    this.user = this.userProvider.getCurrentUser();
  }

  ngAfterViewInit() {
    this.getStoreHighestDiscount();
  }

  emit(store: Store) {
    if (store.isTakeAway) {
      this.analyticsProvider.logEvent('mn_openRestoOnListTakeAway', 'STORE_LIST');
    } else {
      this.analyticsProvider.logEvent('mn_openRestoOnListTable', 'STORE_LIST');
    }
    this.storeClicked.emit(store);
  }

  getStoreHighestDiscount() {
    for (let i = 0; i < this.stores.length; i++) {
      const store = this.stores[i];
      let highestDiscount = {
        acquirers: [],
        discountPercent: 0,
        issuer: "",
        number: "",
      };
      if (store.cardDiscounts) {
        for (let n = 0; n < store.cardDiscounts.length; n++) {
          const cd = store.cardDiscounts[n];
          if (Number(cd.discountPercent) >= Number(highestDiscount.discountPercent)) {
            highestDiscount.issuer = cd.issuer;
            highestDiscount.discountPercent = cd.discountPercent;
            if (!highestDiscount.acquirers.find(hd => { return hd == cd.acquirer }))
              highestDiscount.acquirers.push(cd.acquirer);
            highestDiscount.number = cd.number;
          }
        }
        store.highestDiscount = highestDiscount;
      }
    }
  }
}
