import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Events } from 'ionic-angular';
import { Item } from '../../models/item';
import { Store } from '../../models/store';
import { DEFAULT_IMG_PLACEHOLDER } from '../../providers/constants';
import { ItemProvider } from '../../providers/item/item';
import { UserProvider } from '../../providers/user/user';
import { StoreProvider } from '../../providers/store/store';
import { CategoryProvider } from '../../providers/category/category';

@Component({
  selector: 'recommendedItems',
  templateUrl: 'recommendedItems.html',
})
export class RecommendedItemsComponent {
  readonly DEFAULT_RECOMMENDED_QUANTITY: number = 5;
  readonly DEFAULT_IMG_PLACEHOLDER = DEFAULT_IMG_PLACEHOLDER;

  @Input('stores') stores: Store[];
  @Input('item') item: Item;
  @Input('quantity') quantity: number = this.DEFAULT_RECOMMENDED_QUANTITY;
  @Input('options') options: {
    mainTitle?: string;
    showPrice?: boolean;
    showStore?: boolean;
    isTA?: boolean;
    showSkeleton?: boolean;
  } = {
    mainTitle: '',
    showPrice: false,
    showStore: false,
    isTA: false,
    showSkeleton: false,
  };
  @Output() recommendedLoaded = new EventEmitter<Boolean>(false);

  recommendedItems: Array<Item> = [];
  public loader: boolean = false;

  constructor(
    public events: Events,
    public itemProvider: ItemProvider,
    public userProvider: UserProvider,
    public storeProvider: StoreProvider,
    public categoryProvider: CategoryProvider
  ) {}

  ngOnInit() {
    setTimeout(async () => {
      const user = this.userProvider.getCurrentUser();
      if (!this.stores) return;
      if (user && user.menooUser) {
        this.recommendedItems =
          this.stores.length > 1
            ? await this.itemProvider.getHomeRecommended(
              this.userProvider.getNavigation(),
              Boolean(user.menooUser)
            )
            : await this.itemProvider.getStoreRecommended(
              this.stores[0],
              this.userProvider.getNavigation()
            );
      }
      this.loader = true;
      if (this.recommendedItems && this.recommendedItems.length) this.recommendedLoaded.emit(true);
    }, 500);
  }

  onImageLoad(e) {
    e.target.className = 'background-secondary';
  }

  clickAction(item: Item) {
    this.events.publish('recommendedItemClick', item);
  }
}
