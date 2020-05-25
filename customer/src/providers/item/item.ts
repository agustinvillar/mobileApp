import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Item } from "../../models/item";
import { CartItem } from "../../models/cart-item";
import { ItemReview } from "../../models/item-review";
import { UserProvider } from "../user/user";
import firebase from 'firebase';

/*
 Generated class for the ItemProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
@Injectable()
export class ItemProvider {
  private itemCollection: AngularFirestoreCollection<Item>;

  constructor(public afs: AngularFirestore, public userProvider: UserProvider) {
  }

  // get all items

  // get item by category id
  findByStore(storeId, orderBy, orderDirection) {
      let item;
      let items = [];
      const db = firebase.firestore();
      const collection = db.collection('itemStore/'+storeId+'/items/')
      let query = collection.where('isActive', '==', true)
      .orderBy(orderBy, orderDirection)
      return new Promise((resolve, reject) => {
      query.get().then(snapshot => {
        snapshot.forEach(doc => {
          item = doc.data();
          item.id = doc.id;
          items.push(item) 
        });
        resolve(items);
      });
    });
  }



  // add review to item
  addReview(item: CartItem, userId: string) {
    return this.userProvider.getCurrent().take(1).subscribe(user => {
      user.id = userId;

      return this.afs.collection<ItemReview>('itemStore/'+item.storeId+'/items/' + item.id + '/reviews').add({
        user: user,
        rating: item.review.rating,
        comment: item.review.comment
      });
    });
  }

  get(id: string) {
    return this.afs.doc<Item>('items/' + id).valueChanges();
  }
  
}
