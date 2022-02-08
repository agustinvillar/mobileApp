import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NavController } from 'ionic-angular';
import { ListType, HomeListItem, HomeListStore } from '../../../../models/homeList';
import { User } from '../../../../models/user';
import { PROMO_BANNER_IMG_HOME, PROMO_TEXT_IMG_HOME, PROMO_BUTTON_IMG  } from '../../../../providers/constants';
import { UserProvider } from '../../../../providers/user/user';
import { Store } from '../../../../models/store';
import { StoreProvider } from '../../../../providers/store/store';
import { PromoStoresPage } from '../../../../pages/promoStores/promoStores';
import { ViewTypes } from '../../../../providers/user/user';


@Component({
  selector: 'horizontal-list',
  templateUrl: 'horizontal-list.html'
})
export class HorizontalListComponent {
  readonly dataTypes = ListType;
  readonly PROMO_BANNER_IMG = PROMO_BANNER_IMG_HOME;
  readonly PROMO_TEXT_IMG = PROMO_TEXT_IMG_HOME;
  readonly PROMO_BUTTON_IMG = PROMO_BUTTON_IMG;
  public user: User;
  public storesInList: Store[];
  public promoStores: Store[];
  public viewType: ViewTypes;
  public loader: boolean = false;
  @Input('title') title: string;
  @Input('type') type: ListType;
  @Input('list') list: number;
  @Input('listItems') listItems: HomeListItem[] | HomeListStore[];
  @Output() clickAction = new EventEmitter<HomeListItem | HomeListStore>();
  constructor(
      public nav: NavController,
      public userProvider: UserProvider,
      public storeProvider: StoreProvider
  ) {}

  async ngOnInit() {
      if(this.list==0){
        this.user = this.userProvider.getCurrentUser();
        this.viewType = this.userProvider.getNavigation();
        this.storeProvider.storesSubject.take(1).subscribe(async (stores: Store[]) => {
            this.storesInList = stores;
            this.loader = true;
        });
        this.storesInList = this.storesInList.filter(item => !item.testingStore && !item.isBlocked && !item.isEditing && item.inProduction? item : false);
        await this.getStoresPromos();
      }else{
        this.loader = true;
      }
  }

  emitClick(clicked: HomeListItem | HomeListStore) {
      this.clickAction.emit(clicked);
  }
  
  /**
   * Get restaurants with active promotions
   */
  async getStoresPromos() {
    this.promoStores = await this.storeProvider.getStoresPromos(this.storesInList, this.viewType, 2);
    return this.promoStores;
  }
  /**
   * Show Store Promos
   */
  showPromos() {
      this.nav.push(PromoStoresPage, {
          navigation: 4,
          user: this.user,
          market: 0,
          stores: this.promoStores
      });
  }
}