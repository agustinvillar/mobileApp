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
  @Input('isTakeAway') isTakeAway: boolean;
  @Input('isBooking') isBooking: boolean;
  @Input('isMarket') isMarket: boolean;
  @Input('isTable') isTable: boolean;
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
    setTimeout(async () => {
      let promotions;
      if (!this.stores) return;
      if (this.stores.length > 1) {
        this.recommendedItems = await this.itemProvider.getHomeRecommended(this.stores, this.quantity, this.userProvider.getCurrentUser(), this.userProvider.getNavigation());
        if (this.recommendedItems) {
          for (let i = 0; i < this.recommendedItems.length; i++) {
            const recommended = this.recommendedItems[i];
            recommended.categoryStore = this.stores[0].categoryStore.find(c => c.id == recommended.categoryId);
            let store = await this.stores.find(s => s.id == recommended.storeId && (s.generalPromotion && s.generalPromotion.activated));
            if (recommended.promotions && recommended.promotions.activated)
              this.calculatePriceIfDiscount(recommended, recommended.promotions);
            else if (recommended.categoryStore && recommended.categoryStore.promotions && recommended.categoryStore.promotions.activated)
              this.calculatePriceIfDiscount(recommended, recommended.categoryStore.promotions);
            else if (store && store.generalPromotion && store.generalPromotion.activated) {
              recommended.hasStoreActivePromotion = true;
              this.calculatePriceIfDiscount(recommended, store.generalPromotion);
            }
            else {
              this.calculatePriceIfDiscount(recommended, null);
            }
          }
        }
      } else {
        this.recommendedItems = await this.itemProvider.getStoreRecommended(this.stores[0], this.item, this.quantity, this.userProvider.getNavigation());
        if (this.recommendedItems) {
          for (let i = 0; i < this.recommendedItems.length; i++) {
            const recommended = this.recommendedItems[i];
            recommended.categoryStore = this.stores[0].categoryStore.find(c => c.id == recommended.categoryId);
            let store = await this.stores.find(s => s.id == recommended.storeId && (s.generalPromotion && s.generalPromotion.activated));
            if (recommended.categoryStore.promotions && recommended.categoryStore.promotions.activated)
              this.calculatePriceIfDiscount(recommended, recommended.categoryStore.promotions);
            else if (store && store.generalPromotion && store.generalPromotion.activated) {
              recommended.hasStoreActivePromotion = true;
              this.calculatePriceIfDiscount(recommended, store.generalPromotion);
            }
          }
        }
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
    if (item.promotions && item.promotions.activated && item.promotions.table && ((!this.isTakeAway && (this.isBooking || this.isTable)) || (this.isTakeAway && (this.isBooking || this.isTable)) || (!this.isTakeAway && !this.isBooking && !this.isMarket))) {
      item.priceWithDiscount = (item.price - ((Number(promotion.discount.replace('%', '')) * item.price) / 100)).toFixed(2);
      item.priceWithDiscountTA = item.priceTA;
      item.priceWithDiscountMarket = item.priceTA
    }
    else if (item.promotions && item.promotions.activated && item.promotions.takeAway && (this.isTakeAway && (!this.isBooking && !this.isTable))) {
      item.priceWithDiscountTA = (item.priceTA - ((Number(promotion.discount.replace('%', '')) * item.priceTA) / 100)).toFixed(2);
      item.priceWithDiscount = item.price;
      item.priceWithDiscountMarket = item.priceTA;
    }
    else if (item.promotions && item.promotions.activated && item.promotions.market && this.isMarket) {
      item.priceWithDiscountTA = item.priceTA;
      item.priceWithDiscount = item.price;
      item.priceWithDiscountMarket = (item.priceTA - ((Number(promotion.discount.replace('%', '')) * item.priceTA) / 100)).toFixed(2);
    }
    else if (promotion && promotion.table && ((!this.isTakeAway && (this.isBooking || this.isTable)) || (this.isTakeAway && (this.isBooking || this.isTable)) || (!this.isTakeAway && !this.isBooking && !this.isMarket && !this.isTable))) {
      item.priceWithDiscount = (item.price - ((Number(promotion.discount.replace('%', '')) * item.price) / 100)).toFixed(2);
      item.priceWithDiscountTA = item.priceTA;
      item.priceWithDiscountMarket = item.priceTA
    }
    else if (promotion && promotion.takeAway && (this.isTakeAway && (!this.isBooking && !this.isTable))) {
      item.priceWithDiscountTA = (item.priceTA - ((Number(promotion.discount.replace('%', '')) * item.priceTA) / 100)).toFixed(2);
      item.priceWithDiscount = item.price;
      item.priceWithDiscountMarket = item.priceTA;
    }
    else if (promotion && promotion.market && this.isMarket) {
      item.priceWithDiscountTA = item.priceTA;
      item.priceWithDiscount = item.price;
      item.priceWithDiscountMarket = (item.priceTA - ((Number(promotion.discount.replace('%', '')) * item.priceTA) / 100)).toFixed(2);
    }
    else {
      item.priceWithDiscountTA = item.priceTA;
      item.priceWithDiscount = item.price;
      item.priceWithDiscountMarket = item.priceTA;
    }
  }
}
