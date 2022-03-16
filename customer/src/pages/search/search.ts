import { Component } from '@angular/core';
import { NavParams, NavController, Modal, ModalController } from 'ionic-angular';

import { Store } from '../../models/store';
import { User } from '../../models/user';
import { Item } from '../../models/item';
import { CategoryStore } from '../../models/categoryStore';

import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { StoreProvider } from "../../providers/store/store";
import { LogEvents, Views } from '../../providers/enums';
import { LoadingProvider } from '../../providers/loading/loading';

import { UserProvider, ViewTypes } from '../../providers/user/user';
import { AboutPage } from '../about/about';
import { MapPage } from '../map/map';
import { SwalProvider } from '../../providers/swal/swal';

import { ModalRecommendedPage } from '../modal-recommended/modal-recommended';
import { ModalJoinTablePage } from '../modalJoinTable/modalJoinTable';
import { LoginPage } from '../login/login';
import { NAVIGATION_TA, VIEW_TYPE } from '../../providers/constants';
import { ItemProvider } from '../../providers/item/item';

@Component({
  selector: 'page-search',
  templateUrl: 'search.html',
})
export class SearchPage {
    user: User;
    public stores: Store[] = [];
    public storesInList: Store[];
    public showModal: boolean = false;
    public fromRecommended: boolean = false;
    public recommendedModal: Modal;
    public loader: boolean = false;
    public menuToogle: boolean = false;
    public searchTerm: String = '';
    itemList: any = []; 
    constructor(
        private nav: NavController,
        private navParams: NavParams,
        private analyticsProvider: AnalyticsProvider,
        private loadingProvider: LoadingProvider,
        public storeProvider: StoreProvider,
        public itemProvider: ItemProvider,
        public swalProvider: SwalProvider,
        public userProvider: UserProvider,
        public modalCtrl: ModalController
    ) {
        this.analyticsProvider.trackPage(Views.PROMOTION_STORE);
        this.searchTerm = this.navParams.get('searchTerm');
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
        this.searchByWord();
        await this.getStoresPromo();
        this.loadingProvider.dismiss();
        this.loader = true;

    }
    /**
     * Filter Promos
     */
    async getStoresPromo() {
        this.stores = [];
        this.stores = await this.storeProvider.getStoresPromos(this.storesInList, VIEW_TYPE, NAVIGATION_TA, this.itemList);
        this.stores = await this.storeProvider.setBankDiscounts(this.stores);
        if (!this.user || (this.user && !this.user.menooUser)) {
            this.stores = this.stores.filter(item => item.testingStore ? false : item)
        }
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
               if(coupon){
                this.storesInList[key].activeCoupon = coupon
               }
            });
            this.storesInList[key].activeGift = this.storeProvider.hasActiveValidGifts(this.storesInList[key]);
            this.storesInList[key].isNew = this.storeProvider.isNewStore(this.storesInList[key]);
        });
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
           
          this.analyticsProvider.logEvent(LogEvents.OPEN_RESTO_LIST);
          await this.loadingProvider.present();
          
            if (this.showModal) {
                return false;
            }
            this.showModal = true;
            this.recommendedModal = this.modalCtrl.create(
                ModalRecommendedPage, {
                store: store,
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

    searchByWord() {
      if (this.searchTerm && this.searchTerm.trim() != '') {
          this.storesInList = this.storesInList.filter(
              item =>
                  item.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                  item.address.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                  item.description.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                  this.searchCategoriesByWord(item.categoryStore) ||
                  this.searchSpecialityByWord(item.speciality)
          );
      }
  }
  /**
   * Search categories by word, validate if the item is an array or a string
   * @param services 
   * @returns 
   */
  searchCategoriesByWord(categories: any) {
      if (Array.isArray(categories)) {
          for (let i = 0; i < categories.length; i++) {
              if (categories[i].name.toLowerCase().includes(this.searchTerm.toLowerCase())) {
                  return true;
              }
          }
      } else {
          if (categories.toLowerCase().includes(this.searchTerm.toLowerCase())) {
              return true;
          }
      }
      return false;
  }
  /**
   * Search specility by word, validate if the item is an array or a string
   * @param specialty 
   * @returns 
   */
  searchSpecialityByWord(specialty: any) {
      if (Array.isArray(specialty)) {
          for (let i = 0; i < specialty.length; i++) {
              if (specialty[i].toLowerCase().includes(this.searchTerm.toLowerCase())) {
                  return true;
              }
          }
      } else {
          if (specialty.toLowerCase().includes(this.searchTerm.toLowerCase())) {
              return true;
          }
      }
      return false;
  }
  filterBySearchTerm(searchTerm: String) {
      let aux = this.itemList.filter((item: Item) => {
          // fix para items viejos con category como Object en vez de String
          let category;
          let auxOldItem: any = item;
          if (typeof (item.category) === 'string') {
              category = item.category;
          } else if (auxOldItem.category.name) {
              category = auxOldItem.category.name;
          }
          return this.compareSearchStrings(item.name, searchTerm) ||
              this.compareSearchStrings(category, searchTerm) ||
              this.compareSearchStrings(item.description, searchTerm) ||
              (item.customCategory && this.searchInCategoryFilters(item, searchTerm));
      });
      this.storesInList = this.storesInList.filter((store) => {
          let ret
          for (let au of aux) {
              ret = ret || (au.storeId == store.id);
          }
          return ret || this.compareSearchStrings(store.name, searchTerm);
      });
  }
  searchInCategoryFilters(item: Item, searchTerm: String) {
      for (let catFilter of item.categoryFilters) {
          if (this.compareSearchStrings(catFilter.name, searchTerm)) {
              return true;
          }
      }
      return false;
  }
  searchInCategoryFiltersById(categoryId: String, category: CategoryStore) {
      for (let systemCategory of category.systemCategories) {
          if (systemCategory.id === categoryId) {
              return true;
          }
      }
      return false;
  }
  compareSearchStrings(compareTo: String, searchTerm: String) {
      if (searchTerm && compareTo &&
          compareTo.toLowerCase()
              .normalize('NFD')
              .replace(/[\u0300-\u036f]/g, "") //Para buscar tildes
              .toLowerCase()
              .indexOf(searchTerm.toLowerCase()) > -1
      ) {
          return true;
      }
      return false;
  }
}