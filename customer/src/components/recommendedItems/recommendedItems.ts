import { Component, Input } from '@angular/core';
import { Events } from 'ionic-angular';
import { Item } from '../../models/item';
import { Store } from '../../models/store';
import { DEFAULT_IMG_PLACEHOLDER } from '../../providers/constants';
import { ItemProvider } from '../../providers/item/item';
import { UserProvider } from '../../providers/user/user';

@Component({
  selector: 'recommendedItems',
  templateUrl: 'recommendedItems.html'
})
export class RecommendedItemsComponent {
  readonly DEFAULT_RECOMMENDED_QUANTITY: number = 5;
  readonly DEFAULT_IMG_PLACEHOLDER = DEFAULT_IMG_PLACEHOLDER;

  @Input('stores') stores: Store[];
  @Input('item') item: Item;
  @Input('quantity') quantity: number = this.DEFAULT_RECOMMENDED_QUANTITY;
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
  recommendedItems: Array<Item> = [];

  constructor(public events: Events, public itemProvider: ItemProvider, public userProvider: UserProvider) { }

  ngOnInit() {
    setTimeout(() => {
      if (!this.stores) return;
      if (this.stores.length > 1) {
        this.itemProvider.getHomeRecommended(this.stores, this.quantity, this.userProvider.getCurrentUser(), this.userProvider.getNavigation()).then(res=>{
          this.recommendedItems =  res;
        })
      } else {
        this.itemProvider.getStoreRecommended(this.stores[0], this.item, this.quantity, this.userProvider.getNavigation()).then(res=>{
          this.recommendedItems =  res;
          if (this.recommendedItems) {
            this.recommendedItems.forEach(recommended => {
              recommended.categoryStore = this.stores[0].categoryStore.find(c => c.id == recommended.categoryId);
              let store = this.stores.find(s=> s.id == recommended.storeId && (s.generalPromotion && s.generalPromotion.activated));
              if(recommended.promotions && recommended.promotions.activated)
                this.calculatePriceIfDiscount(recommended, recommended.promotions);
              else if(store){
                recommended.hasStoreActivePromotion = true;
                this.calculatePriceIfDiscount(recommended, store.generalPromotion);
              }
              else if(recommended.categoryStore.promotions && recommended.categoryStore.promotions.activated)
                this.calculatePriceIfDiscount(recommended, recommended.categoryStore.promotions);
            });
          }
        })
      }
    }, 500);
  }

  onImageLoad(e) {
    e.target.className = "background-secondary";
  }

  clickAction(item: Item) {
    this.events.publish('recommendedItemClick', item);
  }

  calculatePriceIfDiscount(item, promotion) {
      if (item.promotions && item.promotions.activated) {
        item.priceWithDiscount = (item.price - ((Number(item.promotions.discount.replace('%', '')) * item.price) / 100)).toFixed(2);
        item.priceWithDiscountTA = (item.priceTA - ((Number(item.promotions.discount.replace('%', '')) * item.priceTA) / 100)).toFixed(2);
      }
      else if(promotion){
        item.priceWithDiscount = (item.price - ((Number(promotion.discount.replace('%', '')) * item.price) / 100)).toFixed(2);
        item.priceWithDiscountTA = (item.priceTA - ((Number(promotion.discount.replace('%', '')) * item.priceTA) / 100)).toFixed(2);
      }
  }
}
