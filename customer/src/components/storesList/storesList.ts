import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Store } from '../../models/store';
import { User } from '../../models/user';
import { UserProvider } from '../../providers/user/user';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { LogEvents, PromoCards } from '../../providers/enums';
import { StoreProvider } from '../../providers/store/store';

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
    public analyticsProvider: AnalyticsProvider,
    public storeProvider: StoreProvider
  ) {
    this.user = this.userProvider.getCurrentUser();

  }

  async ngAfterViewInit() {
    this.getStoreHighestDiscount();
    this.stores.map((item) => {
      this.storeProvider.getActiveCoupon(item).then((coupon) => {
        item.activeCoupon = coupon
      });
    })
  }

  emit(store: Store) {
    if (store.isTakeAway) {
      this.analyticsProvider.logEvent(LogEvents.OPEN_LIST_TA);
    } else {
      this.analyticsProvider.logEvent(LogEvents.OPEN_LIST_TABLE);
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
  /**
   * Validate if the restaurant has more than one discount available
   * @param store 
   * @returns 
   */
  checkTwoDiscounts(store: Store){
    if( (store.highestDiscount && store.highestDiscount.discountPercent > 0) &&
      ( (store.activeCoupon && store.activeCoupon.showApp) || store.activePromotion )){
        return true;
      }
    return false;
  }
}
