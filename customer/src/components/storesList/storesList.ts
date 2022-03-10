import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Store } from '../../models/store';
import { User } from '../../models/user';
import { UserProvider } from '../../providers/user/user';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { LogEvents, PromoCards } from '../../providers/enums';
import { StoreProvider } from '../../providers/store/store';
import { LOCALS } from '../../providers/messages';
import { VIEW_TYPE } from '../../providers/constants';
import { Item } from '../../models/item';

@Component({
  selector: 'storesList',
  templateUrl: 'storesList.html'
})
export class StoresListComponent {
  @Input('stores') stores: Store[] = [];
  @Input('items') items: Item[] = [];
  @Input('title') title: string = LOCALS;
  @Input('navigation') navigation: number;
  @Input('viewType') viewType: any;
  @Input('loader') loader: any;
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


    this.stores.map((item) => {
      this.storeProvider.getActiveCoupon(item).then((coupon) => {
        if(coupon){
          item.activeCoupon = coupon
        }
      });
    })
    this.stores = await this.storeProvider.getStoresPromos(this.stores, this.viewType || VIEW_TYPE, this.navigation, this.items);
    this.stores = await this.storeProvider.setBankDiscounts(this.stores);
  }
  emit(store: Store) {
    if (store.isTakeAway) {
      this.analyticsProvider.logEvent(LogEvents.OPEN_LIST_TA);
    } else {
      this.analyticsProvider.logEvent(LogEvents.OPEN_LIST_TABLE);
    }
    this.storeClicked.emit(store);
  }
 
}
