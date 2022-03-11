import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DEFAULT_IMG_PLACEHOLDER } from '../../../../providers/constants';
import { HomeListStore } from '../../../../models/homeList';
import { StoreProvider } from '../../../../providers/store/store';
import { Store } from '../../../../models/store';
import { AnalyticsProvider } from '../../../../providers/analytics/analytics';
import { LogEvents } from '../../../../providers/enums';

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
    public storeProvider: StoreProvider,
    public analyticsProvider: AnalyticsProvider
  ) { }

  onImageLoad(e) {
    e.target.className = "background-secondary";
  }

  emit() {
    if (this.list == 0) {
      this.analyticsProvider.logEvent(LogEvents.SELECT_STORE_HOME);
    }
    if (this.list == 1) {
      this.analyticsProvider.logEvent(LogEvents.SELECT_STORE_TA_HOME);
    }
    if (this.list == 1) {
      this.analyticsProvider.logEvent(LogEvents.SELECT_STORE_GO);
    }
    this.storeClicked.emit(this.store);
  }

  async ngOnInit() {
    if (this.list == 0) {
      this.storeFilter = this.storesLists.filter((item) => item.id == this.store.storeId)[0];
      this.storeFilter = this.storeProvider.setDiscounts(this.storeFilter);
    }
  }

}
