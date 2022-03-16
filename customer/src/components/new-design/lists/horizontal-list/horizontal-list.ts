import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NavController } from 'ionic-angular';
import { ListType, HomeListItem, HomeListStore } from '../../../../models/homeList';
import { User } from '../../../../models/user';
import { PROMO_BANNER_IMG_HOME, NAVIGATION_TA, VIEW_TYPE } from '../../../../providers/constants';
import { Store } from '../../../../models/store';
import { StoreProvider } from '../../../../providers/store/store';
import { PromoStoresPage } from '../../../../pages/promoStores/promoStores';
import { ItemProvider } from '../../../../providers/item/item';
import { AnalyticsProvider } from '../../../../providers/analytics/analytics';
import { LogEvents } from '../../../../providers/enums';


@Component({
    selector: 'horizontal-list',
    templateUrl: 'horizontal-list.html'
})
export class HorizontalListComponent {
    readonly dataTypes = ListType;
    readonly PROMO_BANNER_IMG = PROMO_BANNER_IMG_HOME;
    public user: User;
    public storesInList: Store[];
    public promoStores: Store[];
    public loader: boolean = false;
    @Input('title') title: string;
    @Input('type') type: ListType;
    @Input('list') list: number;
    @Input('listItems') listItems: HomeListItem[] | HomeListStore[];
    @Output() clickAction = new EventEmitter<HomeListItem | HomeListStore>();
    itemList: any = [];
    constructor(
        public nav: NavController,
        public storeProvider: StoreProvider,
        public itemProvider: ItemProvider,
        public analyticsProvider: AnalyticsProvider
    ) { }
    async ngOnInit() {
        if (this.list == 0) { // search stores (recommended)
            if (this.itemList.length == 0) {
                this.itemList = await this.itemProvider.getAllItems();
            }
            this.storesInList = await this.storeProvider.getAllStores();
            this.storesInList = this.storesInList.filter(item => !item.testingStore && !item.isBlocked && !item.isEditing && item.inProduction ? item : false);
            await this.setStoreExtraData();
            await this.getStoresPromos();
            this.loader = true;
        } else {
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
        this.promoStores = await this.storeProvider.getStoresPromos(this.storesInList, VIEW_TYPE, NAVIGATION_TA, this.itemList);
        this.promoStores = await this.storeProvider.setLocationStores(this.promoStores);
        return this.promoStores;
    }
    /**
     * Show Store Promos
     */
    showPromos() {
        this.analyticsProvider.logEvent(LogEvents.SELECT_PROMO_BANNER);
        this.nav.push(PromoStoresPage, {
            navigation: NAVIGATION_TA,
            fromRecommended: true,
            viewType: VIEW_TYPE,
            user: this.user,
            market: 0
        });
    }
    async setStoreExtraData() {
        return this.storesInList.forEach((value, key) => {
            // TODO limit by 6 cats
            this.storeProvider.loadValuesForStore(this.storesInList[key]);
            if (this.user && this.user.favorites && this.user.favorites.length > 0) {
                this.storesInList[key].isFav = this.user.favorites.includes(value.id);
            }
            this.storeProvider.getIfOpen(this.storesInList[key]).then((data)=>{
                this.storesInList[key].canIopen = data;
            })
            this.storeProvider.getActiveCoupon(this.storesInList[key]).then((coupon) => {
                if (coupon) {
                    this.storesInList[key].activeCoupon = coupon
                }
            });
            this.storesInList[key].activeGift = this.storeProvider.hasActiveValidGifts(this.storesInList[key]);
            this.storesInList[key].isNew = this.storeProvider.isNewStore(this.storesInList[key]);
        });
    }
}