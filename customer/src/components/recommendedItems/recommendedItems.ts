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
  public loader: boolean = false;
  @Output() recommendedLoaded = new EventEmitter<Boolean>(false);
  recommendedItems: Array<Item> = [];
  constructor(
    public events: Events,
    public itemProvider: ItemProvider,
    public userProvider: UserProvider,
    public storeProvider: StoreProvider,
    public categoryProvider: CategoryProvider
  ) { }


  ngOnInit() {
    let interval = setTimeout(async () => {
      await this.loadRecommended();
      this.loader = true;
      clearTimeout(interval);
    }, 500);
  }
  /**
   * Load recommended restaurants
   * @returns 
   */
  async loadRecommended() {
    if (this.recommendedItems.length > 0) return;
    const user = this.userProvider.getCurrentUser();
    if (!this.stores) return;
    if (user && user.menooUser) {
      this.recommendedItems =
        this.stores.length > 1 ?
          await this.itemProvider.getHomeRecommended(
            this.userProvider.getNavigation(),
            Boolean(user.menooUser)
          ) :
          await this.itemProvider.getStoreRecommended(
            this.stores[0],
            this.userProvider.getNavigation()
          );
    } else {
      this.recommendedItems = await this.itemProvider.getHomeRecommended(
        this.userProvider.getNavigation(),
        true
      );
    }
    if (this.recommendedItems && this.recommendedItems.length) this.recommendedLoaded.emit(true);
  }
  /**
   * add image class
   * @param e 
   */
  onImageLoad(e) {
    e.target.className = 'background-secondary';
  }
  /**
   * onckick recommended item
   * @param item 
   */
  clickAction(item: Item) {
    this.events.publish('recommendedItemClick', item);
  }
}