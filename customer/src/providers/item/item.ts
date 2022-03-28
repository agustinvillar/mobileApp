import { Injectable } from '@angular/core';
import { AngularFirestore } from "angularfire2/firestore";
import { Item } from "../../models/item";
import { ItemReview } from "../../models/item-review";
import firebase from 'firebase/app';
import 'firebase/firestore';
import { Subscription, BehaviorSubject, Observable } from 'rxjs';
import { API_URL, DEFAULT_ITEM_THUMB } from "../../providers/constants";
import { StoreProvider } from '../store/store';
import { Store } from '../../models/store';
import { RestoMenuByType } from '../../models/restoMenuByType';
import { ViewTypes } from '../user/user';
import { RestoMenu } from '../../models/restoMenu';
import { PreLoadedMenu } from '../../models/preLoadedMenu';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { ErrorLog } from '../../models/ErrorLog';
import { LogProvider } from '../log/log';
import { AnalyticsProvider } from '../analytics/analytics';
import { LogEvents } from '../enums';

@Injectable()
export class ItemProvider {
  private allRecommendedItems: {};
  private subsToStoreItem: Array<{
      subscription: Subscription,
      storeId: string,
      subject: BehaviorSubject<Array<Item >>
  }>= [];
  items: Array<Item>;
  private subscriptionsArray: Subscription[] = [];
  private allItems: Item[];
  private allMenus: Array<RestoMenu>;
  private allPreloadedMenus: Array<PreLoadedMenu>;
  constructor(
      public afs: AngularFirestore, public storeProvider: StoreProvider,
      public http: HttpClient, public logProvider: LogProvider,
      private analyticsProvider: AnalyticsProvider
  ) {}
  init() {
      let recommendedSub = this.getAllRecommended().subscribe(res => {
          this.allRecommendedItems = res;
      });
      this.storeProvider.listenToRestoMenus().subscribe(() => {
          this.getPreLoadedMenus();
          this.getRestoMenus();
      });
      this.storeProvider.listenToPreLoadedMenus().subscribe(() => {
          this.getPreLoadedMenus();
          this.getRestoMenus();
      });
      this.subscriptionsArray.push(recommendedSub);
  }
  async getAllItems() {
      if (!this.allItems) {
          this.allItems = await this.all();
      }
      return this.allItems;
  }
  subToStoreItems(storeId) {
      let found = this.subsToStoreItem.find(sub => {
          return sub.storeId == storeId;
      })
      if (found) {
          this.items = found.subject.value;
          return found.subject;
      } else {
          let newSub = {
              subscription: null,
              storeId: storeId,
              subject: new BehaviorSubject<Array<Item >> ([])
          }
          let sub = this.afs.collection<Item>('items', ref => ref.where('isActive', '==', true).where('storeId', '==', storeId)).snapshotChanges().map(actions => {
              return actions.map(a => {
                  const data = a.payload.doc.data() as Item;
                  const id = a.payload.doc.id;
                  return {
                      id,
                      ...data
                  };
              });
          }).subscribe(res => {
              this.items = res;
              newSub.subject.next(res);
              newSub.subscription = sub;
          });
          this.subsToStoreItem.push(newSub);
          return newSub.subject;
      }
  }
  getPreLoadedMenus() {
      this.storeProvider.getAllPreLoadedMenusOnce().then((res: PreLoadedMenu[]) => {
          if (res && res.length>0) this.allPreloadedMenus = res;
      })
  }
  getRestoMenus() {
      this.storeProvider.getAllRestoMenus().then((res: RestoMenu[]) => {
          if (res && res.length>0) this.allMenus = res;
      })
  }
  getAllMemory() {
      return this.items;
  }
  getAllMenus() {
      return this.allMenus;
  }
  getAllPreloadedMenus() {
      return this.allPreloadedMenus;
  }
  // get all items
  all(): Promise<Item[]>{
      let item: Item;
      let items: Item[] = [];
      const db = firebase.firestore();
      const collection = db.collection('items').where('isActive', '==', true);
      return new Promise((resolve, reject) => {
          collection.get().then(snapshot => {
              snapshot.forEach(doc => {
                  item = doc.data() as Item;
                  item.id = doc.id;
                  items.push(item);
              });
              resolve(items);
          });
      });
  }
  allSnapshot() {
      return this.afs.collection<Item>('items', ref => ref.where('isActive', '==', true)).snapshotChanges().map(actions => {
          return actions.map(a => {
              const data = a.payload.doc.data() as Item;
              const id = a.payload.doc.id;
              return {
                  id,
                  ...data
              };
          });
      })
  }
  // get item by category id
  findByCategoryId(categoryId, storeId, orderBy, orderDirection) {
      let item;
      let items = [];
      const db = firebase.firestore();
      const collection = db.collection('items')
      let query = collection.where('categoryId', '==', categoryId)
          .where('storeId', '==', storeId)
          .where('isActive', '==', true)
          .orderBy(orderBy, orderDirection)
      return new Promise((resolve, reject) => {
          query.get().then(snapshot => {
              snapshot.forEach(doc => {
                  if (doc.data()) {
                      item = doc.data();
                      item.id = doc.id;
                      if (item.isActive === true) {
                          items.push(item)
                      };
                  }
              });
              resolve(items);
          });
      });
  }
  findByStoreId(storeId: string, orderBy: string, orderDirection: firebase.firestore.OrderByDirection) {
      let item;
      let items = [];
      const db = firebase.firestore();
      const collection = db.collection('items')
      let query = collection.where('storeId', '==', storeId)
          .where('isActive', '==', true)
          .orderBy(orderBy, orderDirection)
      return new Promise((resolve, reject) => {
          query.get().then(snapshot => {
              snapshot.forEach(doc => {
                  item = doc.data();
                  item.id = doc.id;
                  if (item.isActive === true) {
                      items.push(item)
                  };
              });
              resolve(items);
          });
      });
  }
  getAllRecommended(): Observable<{}>{
      return this.afs.collection<Item>('items', ref =>
          ref.where('recommended', '==', true)
          .where('isActive', '==', true)
          .orderBy('name', 'asc')
      ).snapshotChanges().map(actions => {
          let item: Item;
          let items = {};
          actions.forEach(a => {
              const data = a.payload.doc.data() as Item;
              const id = a.payload.doc.id;
              item = {
                  id,
                  ...data
              };
              if (this.hasImage(item)) {
                  if (!items[item.storeId]) {
                      items[item.storeId] = [];
                  }
                  items[item.storeId].push(item);
              }
          });
          return items;
      });
  }
  // get all reviews of items
  getReviews(itemId) {
      return this.afs.collection<ItemReview>('items/' + itemId + '/reviews').valueChanges();
  }
  get(id: string) {
      return this.afs.doc<Item>('items/' + id).valueChanges();
  }
  async getFilteredItemList(store, view) {
      let menu;
      let items = [];
      let categories = []
      try {
          menu = await this.evaluateRestoMenu(store.id, view);
          if (menu) {
              for (let cat of menu.categories) {
                  items = this.loadAllItems(items, cat.items, this.allRecommendedItems[store.id], store, true);
              }
              return categories;
          }
      } catch (err) {
          return store ? this.filterInactiveCatItems(store) : [];
      }
  }
  filterInactiveCatItems(store) {
      let ret = this.allRecommendedItems[store.id];
      if (ret) {
          let itemCat;
          for (let item of ret) {
              itemCat = store.categoryStore.find(cat => {
                  return cat.id == item.categoryId;
              });
              if (itemCat.isActive == false) {
                  ret = ret.filter(it => {
                      return it.categoryId != itemCat.id;
                  })
              }
          }
      }
      return ret;
  }
  //get one item from each store
  async getHomeRecommended(view, menooUser: boolean) {
      try {
          const url = API_URL + 'api/Store/HomeNavigation';
          const headers = new HttpHeaders().append('Content-Type', 'application/json');
          const params = new HttpParams()
              .set("navigation", view)
              .set("menooUser", menooUser.toString());
          return this.http.get<Array<Item >> (url, {
              headers,
              params
          }).toPromise() || [];
      } catch (err) {
          this.analyticsProvider.logEvent(LogEvents.ERROR_HOME_RECOMMENDATED);
          const error: ErrorLog = {
              error: JSON.stringify(err),
              page: "ItemProvider",
              function: "getHomeRecommended",
              module: "mobileApp"
          }
          this.logProvider.addError(error);
          this.logProvider.logErrors(error);
          this.logProvider.sendErrorViaEmail(error);
      }
  }
  async getStoreRecommended(store: Store, view) {
      try {
          const url = API_URL + 'api/Store/HomeNavigation';
          const headers = new HttpHeaders().append('Content-Type', 'application/json');
          const params = new HttpParams()
              .set("navigation", view)
              .set("storeId", store.id);
          return this.http.get<Array<Item >> (url, {
              headers,
              params
          }).toPromise() || [];
      } catch (err) {
          this.analyticsProvider.logEvent(LogEvents.ERROR_STORE_RECOMMENDATED);;
          const error: ErrorLog = {
              error: JSON.stringify(err),
              page: "ItemProvider",
              function: "getStoreRecommended",
              module: "mobileApp"
          }
          this.logProvider.addError(error);
          this.logProvider.logErrors(error);
          this.logProvider.sendErrorViaEmail(error);
      }
  }
  async getByMostSold(store: Store, quantity: number, currentItem: Item, view) {
      if (!store) return null;
      let categories = store.categoryStore;
      let items = await this.getFilteredItemList(store, view);
      if (items && items.length>0) {
          let mostSoldItems = items.filter(item => {
              let filterItem = currentItem ? (currentItem.id != item.id) : true;
              let result = this.hasImage(item) && filterItem;
              if (result && categories) {
                  for (let index = 0; index<categories.length; index++) {
                      if (categories[index].id == item.id || categories[index].id == item.categoryId) {
                          if (categories[index].isActive != false) return true;
                          return false;
                      }
                  }
              }
              return false;
          });
          mostSoldItems.sort((a, b) => {
              if (a.soldCount>b.soldCount) {
                  return -1
              }
              if (a.soldCount<b.soldCount) {
                  return 1
              }
              return 0;
          });
          return quantity ? mostSoldItems.slice(0, quantity) : mostSoldItems;
      }
      return null;
  }
  isRecommended(item) {
      return item.recommended && this.hasImage(item);
  }
  hasImage(item: Item) {
      return item.thumbnail != '' && item.thumbnail != DEFAULT_ITEM_THUMB;
  }
  ionViewDidLeave() {
      this.subscriptionsArray.forEach(sub => {
          if (sub) {
              sub.unsubscribe();
          }
      })
  }
  async evaluateRestoMenu(storeId, navigation) {
      if (!this.allMenus) {
          await this.getRestoMenus();
      }
      if (!this.allPreloadedMenus) {
          await this.getPreLoadedMenus();
      }
      let restoMenu;
      if (this.allMenus) restoMenu = this.allMenus.find(menu => {
          return menu.storeId == storeId;
      });
      if (restoMenu) {
          let type: RestoMenuByType;
          if (restoMenu.restoMenuType) {
              type = restoMenu.restoMenuType;
              if (type.differentMenuByCase) {
                  let viewType = navigation;
                  if (viewType == ViewTypes.TAKE_AWAY) {
                      return this.findMenu(type.menuTakeAwayRef);
                  } else {
                      return this.findMenu(type.menuTableOpeningRef);
                  }
              } else {
                  return this.findMenu(type.menuGlobalRef);
              }
          } else {
              throw 'err';
          }
      }
      throw 'err';
  }
  findMenu(typeToEvaluate) {
      if (typeToEvaluate) {
          let findMenu = this.allPreloadedMenus.find(m => {
              return m.id == typeToEvaluate.id;
          });
          if (findMenu) {
              return findMenu;
          } else {
              throw 'err';
          }
      } else {
          throw 'err';
      }
  }
  loadAllItems(itemsToAdd, itemRef, memoryItems, store, preventRpeatedItems ? ) {
      let item;
      let itemCat;
      for (let it of itemRef) {
          item = memoryItems.find(i => {
              return i.id == it.id;
          });
          if (item) {
              itemCat = store.categoryStore.find(cat => {
                  return cat.id == item.categoryId;
              });
              let exists = itemsToAdd.find(it => {
                  return it.id == item.id;
              })
              if ((!preventRpeatedItems || !exists) && item.isActive && (!itemCat && itemCat.isActive != false)) itemsToAdd.push(item);
          }
      }
      return itemsToAdd;
  }
  /**
   * Filter unique categories
   * @param items 
   * @returns 
   */
  filterUniqueCategories(items) {
      let categories = []
      items.forEach((item) => {
          if (!categories.filter((c) => c.id == item.id ? item : false)[0]) {
              categories.push(item);
          }
      })
      return categories;
  }
  /**
   * set discounts options
   * @param item 
   * @param promotion 
   */
  setDiscountsOptions(item: Item, promotion: string) {
      item.options.map((rows) => {
          rows.options.map((opt) => {
              if (opt.price>0) {
                  opt.priceWithoutDiscount = Number(opt.price);
                  if(Number(promotion)>0){
                    opt.price = Number((opt.priceWithoutDiscount - (Number(promotion) * opt.priceWithoutDiscount) / 100).toFixed(2));
                  }
              }
          })
      })
     return item;
  }
}