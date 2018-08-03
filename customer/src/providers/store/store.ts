import { Injectable } from '@angular/core';
import { AngularFirestore } from "angularfire2/firestore";
import { Store } from "../../models/store";

/*
 Generated class for the StoreProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
@Injectable()
export class StoreProvider {
  items: any;
  constructor(public afs: AngularFirestore) {
    this.items = [
            {title: 'Panta Rei'},
            {title: 'Bar Rodo'}
        ]
  }

  all() {
    return this.afs.collection<Store>('stores/').snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Store;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

  setStoreAvailability(storeId: string, available: boolean) {
    return this.afs.doc('stores/' + storeId).update({'hasAvailability': available});
  }

  setStoreAvailabilityFromTable(store: Store) {
    let hasAvailability = false;
     for (let i = 0; i < store.tables.length; i++)
     {
       if (!store.tables[i].isBusy){
         hasAvailability = true;
       }
     }
    return this.afs.doc('stores/' + store.id).update({'hasAvailability': hasAvailability});
  }


  filterItems(searchTerm){

        return this.items.filter((item) => {
            return item.title.toLowerCase().indexOf(searchTerm.toLowerCase()) > -1;
        });

    }

  get(id: string) {
    return this.afs.doc('stores/' + id).valueChanges();
  }

}
