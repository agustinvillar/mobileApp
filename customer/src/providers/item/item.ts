import { Injectable } from '@angular/core';
import { AngularFirestore } from "angularfire2/firestore";
import { Item } from "../../models/item";
import { ItemReview } from "../../models/item-review";
import firebase from 'firebase';
import { Subscription, BehaviorSubject } from 'rxjs';
import { CommonCodeProvider } from '../commonCode/commonCode';
import { DEFAULT_ITEM_THUMB } from "../../providers/constants";
import { Store } from '../../models/store';


@Injectable()
export class ItemProvider {
  private allItems: Array<Item>;
  private subsToStoreItem: Array<{ subscription: Subscription, storeId: string, subject: BehaviorSubject<Array<Item>> }> = [];
  public subsToAllItemSubject: BehaviorSubject<Array<Item>> = new BehaviorSubject<Array<Item>>([]);
  items: Array<Item>;

  constructor(public afs: AngularFirestore, private commonProvider: CommonCodeProvider) {
    this.allSnapshot().subscribe(res => {
      this.allItems = res;
      this.subsToAllItemSubject.next(res);
    })
  }

  subToStoreItems(storeId) {
    let found = this.subsToStoreItem.find(sub => {
      return sub.storeId == storeId;
    })
    if (found) {
      this.items = found.subject.value;
      return found.subject;
    } else {
      let newSub = { subscription: null, storeId: storeId, subject: new BehaviorSubject<Array<Item>>([]) }
      let sub = this.afs.collection<Item>('items', ref => ref.where('isActive', '==', true).where('storeId', '==', storeId)).snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as Item;
          const id = a.payload.doc.id;
          return { id, ...data };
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

  getAllMemory() {
    return this.items;
  }

  getAllMemoryNoStore() {
    return this.allItems;
  }

  // get all items
  all(items) {
    let item;
    items = [];
    const db = firebase.firestore();
    const collection = db.collection('items');
    return new Promise((resolve) => {
      collection.get().then(snapshot => {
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

  allSnapshot() {
    return this.afs.collection<Item>('items', ref => ref.where('isActive', '==', true)).snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Item;
        const id = a.payload.doc.id;
        return { id, ...data };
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
    return new Promise((resolve) => {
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

  findByStoreId(storeId, orderBy, orderDirection) {
    let item;
    let items = [];
    const db = firebase.firestore();
    const collection = db.collection('items')
    let query = collection.where('storeId', '==', storeId)
      .where('isActive', '==', true)
      .orderBy(orderBy, orderDirection)
    return new Promise((resolve) => {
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

  // get all reviews of items
  getReviews(itemId) {
    return this.afs.collection<ItemReview>('items/' + itemId + '/reviews').valueChanges();
  }

  get(id: string) {
    return this.afs.doc<Item>('items/' + id).valueChanges();
  }

  getRecommended(quantity: number, store: Store, currentItem?: Item) {
    let recommendedItems = this.items.filter(item => {
        let filterItem = currentItem ? (currentItem.id != item.id) : true;
        return this.hasImage(item) && item.recommended && filterItem && this.categoryIsActive(item, store);
    });

    if (recommendedItems.length > 0)
      return this.commonProvider.getRandomItems(recommendedItems, quantity);
    else
      return this.getByMostSold(store, quantity, currentItem);
  }

  categoryIsActive(item: Item, store: Store) : boolean{
    if(!store.categoryStore) return false;
    for (let i = 0; i < store.categoryStore.length; i++) {
      if(store.categoryStore[i].id == item.categoryId || store.categoryStore[i].categoryId == item.categoryId){
        if(store.categoryStore[i].isActive === false) return false;
          return true;
      }
    }
    return false;
  }

  getByMostSold(store: Store, quantity?: number, currentItem?: Item) {
    let mostSoldItems = this.items.filter(item => {
        let filterItem = currentItem ? (currentItem.id != item.id) : true;
        return this.hasImage(item) && filterItem && this.categoryIsActive(item, store);
  });

    mostSoldItems.sort((a, b) => {
      if (a.soldCount > b.soldCount) { return -1 }
      if (a.soldCount < b.soldCount) { return 1 }
      return 0;
    });
    return quantity ? mostSoldItems.slice(0, quantity) : mostSoldItems;
  }

  hasImage(item: Item) {
    return item.thumbnail != '' && item.thumbnail != DEFAULT_ITEM_THUMB;
  }

}
