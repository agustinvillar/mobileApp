import { Injectable } from '@angular/core';
import { AngularFirestore } from "angularfire2/firestore";
import { CategoryStore } from "../../models/categoryStore";
import { map } from 'rxjs/operators';

/*
 Generated class for the CategoryProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
@Injectable()
export class CategoryStoreProvider {

  constructor(public afs: AngularFirestore) {
  }

  // get list of categories
  all(storeId) {
    return this.afs.collection<CategoryStore>('categoryStore', ref => ref.where('storeId', '==', storeId)).snapshotChanges().pipe(map(actions => {
      return actions.map((a:any) => {
        const data = a.payload.doc.data() as CategoryStore;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    }));
  }

  // find categories by parent category
  // findParentId(parentId) {
  //   return this.afs.collection<Category>('categoryStore', ref => ref.where('parentId', '==', parentId))
  //     .snapshotChanges().map(actions => {
  //       return actions.map(a => {
  //         const data = a.payload.doc.data() as Category;
  //         const id = a.payload.doc.id;
  //         return {id, ...data};
  //       });
  //     });
  // }
}
