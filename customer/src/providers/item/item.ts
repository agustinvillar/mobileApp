import { Injectable } from '@angular/core';
import { AngularFirestore } from "angularfire2/firestore";
import { Item } from "../../models/item";
import { ItemReview } from "../../models/item-review";
import firebase from 'firebase';
import { Subscription, BehaviorSubject } from 'rxjs';
import { CommonCodeProvider } from '../commonCode/commonCode';
import { DEFAULT_ITEM_THUMB } from "../../providers/constants";
import { CategoryStore } from '../../models/categoryStore';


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
    return new Promise((resolve, reject) => {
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

  findByStoreId(storeId, orderBy, orderDirection) {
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

  // get all reviews of items
  getReviews(itemId) {
    return this.afs.collection<ItemReview>('items/' + itemId + '/reviews').valueChanges();
  }

  get(id: string) {
    return this.afs.doc<Item>('items/' + id).valueChanges();
  }

  getRecommended(quantity: number, categories?: CategoryStore[], currentItem?: Item) {
    let recommendedItems = this.items.filter(item => {
      let filterItem = currentItem ? (currentItem.id != item.id) : true;
      let result = this.hasImage(item) && item.recommended && filterItem;
      if(result) {
        for (let index = 0; index < categories.length; index++) {
          if(categories[index].id == item.id || categories[index].id == item.categoryId){
            if(categories[index].isActive) return true;
            return false;
          }
        }
      }
      return false;
    });

    if (recommendedItems.length > 0)
      return this.commonProvider.getRandomItems(recommendedItems, quantity);
    else
      return this.getByMostSold(categories, quantity, currentItem);
  }

  getByMostSold(categories?: CategoryStore[], quantity?: number, currentItem?: Item) {
    let mostSoldItems = this.items.filter(item => {
      let filterItem = currentItem ? (currentItem.id != item.id) : true;
      let result = this.hasImage(item) && filterItem;
      if(result) {
        for (let index = 0; index < categories.length; index++) {
          if(categories[index].id == item.id || categories[index].id == item.categoryId){
            if(categories[index].isActive) return true;
            return false;
          }
        }
      }
      return false;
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
