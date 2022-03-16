import { Component } from '@angular/core';
import { NavParams, NavController, Modal, ModalController } from 'ionic-angular';

import { Market } from '../../models/market';
import { Store } from '../../models/store';
import { User } from '../../models/user';

import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { StoreProvider } from "../../providers/store/store";
import { CartProvider } from '../../providers/cart/cart';
import { LogEvents, Views } from '../../providers/enums';
import { LoadingProvider } from '../../providers/loading/loading';

import { UserProvider, ViewTypes } from '../../providers/user/user';
import { AboutPage } from '../about/about';
import { MapPage } from '../map/map';
import { SwalProvider } from '../../providers/swal/swal';

import { ModalRecommendedPage } from '../modal-recommended/modal-recommended';
import { ModalJoinTablePage } from '../modalJoinTable/modalJoinTable';
import { LoginPage } from '../login/login';
import { ItemProvider } from '../../providers/item/item';

@Component({
    selector: 'page-promoStores',
    templateUrl: 'promoStores.html'
})

export class PromoStoresPage {
    navigation: number;
    user: User;
    marketPlace: Market;
    public stores: Store[] = [];
    viewType: number;
    public storesInList: Store[];
    public showModal: boolean = false;
    public fromRecommended: boolean = false;
    public recommendedModal: Modal;
    public loader: boolean = false;
    public menuToogle: boolean = false;
    itemList: any = []; 
    constructor(
        private nav: NavController,
        private navParams: NavParams,
        private cartProvider: CartProvider,
        private analyticsProvider: AnalyticsProvider,
        private loadingProvider: LoadingProvider,
        public storeProvider: StoreProvider,
        public swalProvider: SwalProvider,
        public userProvider: UserProvider,
        public modalCtrl: ModalController,
        public itemProvider: ItemProvider
    ) {
        this.marketPlace = this.navParams.get('market');
        this.navigation = this.navParams.get('navigation');
        this.viewType = this.navParams.get('viewType');
        if (this.navParams.get('fromRecommended')) {
            this.fromRecommended = true;
        }
        if (this.navParams.get('menuToogle')) {
            this.menuToogle = true;
        }
        this.analyticsProvider.trackPage(Views.PROMOTION_STORE);
    }
    async ionViewWillEnter() {
        this.user = this.userProvider.getCurrentUser();
        this.loadingProvider.present();
        if(this.itemList.length==0){
            this.itemList = await this.itemProvider.getAllItems();
        }
        this.storesInList = await this.storeProvider.getAllStores();
        this.storesInList = await this.storeProvider.setLocationStores(this.storesInList);
        this.storesInList = this.storesInList.filter(item => !item.isBlocked && !item.isEditing && item.inProduction ? item : false);
        await this.setStoreExtraData();
        await this.getStoresPromo();
        this.loadingProvider.dismiss();
        this.loader = true;

    }
    /**
     * Filter Promos
     */
    async getStoresPromo() {
        this.stores = [];
        this.stores = await this.storeProvider.getStoresPromos(this.storesInList, this.viewType, this.navigation, this.itemList);
        this.stores = await this.storeProvider.setBankDiscounts(this.stores);
        if (!this.user || (this.user && !this.user.menooUser)) {
            this.stores = this.stores.filter(item => item.testingStore ? false : item)
        }
        this.stores = await this.stores.filter((store: Store) => this.storeProvider.checkIsPromo(store) ? store : false);
        await this.stores.sort(function (a, b) { return a.distanceFromUser - b.distanceFromUser });
        return this.stores;
    }
    async setStoreExtraData() {
        return this.storesInList.forEach((value, key) => {
            // TODO limit by 6 cats
            this.storeProvider.loadValuesForStore(this.storesInList[key]);
            if (this.user && this.user.favorites && this.user.favorites.length > 0) {
                this.storesInList[key].isFav = this.user.favorites.includes(value.id);
            }
            this.storeProvider.getIfOpen(this.storesInList[key]).then((data) => {
                this.storesInList[key].canIopen = data;
            });
            this.storeProvider.getActiveCoupon(this.storesInList[key]).then((coupon) => {
                if (coupon) {
                    this.storesInList[key].activeCoupon = coupon
                }
            });
            this.storesInList[key].activeGift = this.storeProvider.hasActiveValidGifts(this.storesInList[key]);
            this.storesInList[key].isNew = this.storeProvider.isNewStore(this.storesInList[key]);
        });
    }
    async seeDetails(store: Store) {
        this.analyticsProvider.logEvent(LogEvents.SELECT_STORE_LISTS);
        await this.loadingProvider.present();
        if (this.fromRecommended) {
            await this.openModalStore(store);
        } else {
            if (await this.cartProvider.proceedToStore(store.id, this.navigation === 2)) {
                this.nav.push(AboutPage, {
                    store: store,
                    user: this.user,
                    immediateTA: this.navigation === 3,
                    market: this.marketPlace
                });
            }
        }
    }
    storesMap() {
        this.analyticsProvider.logEvent(LogEvents.SEE_RESTO_MAP);
        this.nav.push(MapPage, {
            stores: this.stores
        });
    }
    /**
     * Open Modal Store 
     * @param listItem 
     */
    async openModalStore(store: Store) {
        try {
            if (this.showModal) {
                return false;
            }
            this.showModal = true;
            this.recommendedModal = this.modalCtrl.create(
                ModalRecommendedPage, {
                store: store,
                promotion : 1
            }, {
                cssClass: 'modal-recommended'
            }
            );
            this.recommendedModal.present();
            this.recommendedModal.onDidDismiss((data) => {
                this.showModal = false;
                if (data == ViewTypes.BOOKING || data == ViewTypes.TAKE_AWAY) {
                    this.nav.push(AboutPage, {
                        store: store,
                        user: this.user,
                        immediateTA: false,
                        market: false
                    });
                }
                if (data == ViewTypes.JOIN_TABLE) {
                    this.joinTable();
                }
                this.loadingProvider.dismiss();
            });
        } catch (err) {
            this.analyticsProvider.logEvent(LogEvents.ERROR_GO_STORE_RECOMMENDED);
            await this.loadingProvider.dismiss();
            this.swalProvider.showInfo(err, 'error');
        }
    }
    joinTable() {
        this.analyticsProvider.logEvent(LogEvents.EAT_RESTAURANT_SELECTED);
        this.user = this.userProvider.getCurrentUser();
        this.user ? this.modalCtrl.create(ModalJoinTablePage).present() : this.nav.push(LoginPage, {
            loginNeeded: true
        });
    }
}