import { Injectable } from '@angular/core';
import { AngularFirestore } from "angularfire2/firestore";
import { Store } from "../../models/store";
import { Table } from "../../models/table";

/*
 Generated class for the StoreProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
@Injectable()
export class StoreProvider {
  items: any;
  storeInUse: any;
  constructor(public afs: AngularFirestore) {
    this.items = [
            {title: 'Panta Rei'},
            {title: 'Bar Rodo'}
        ]
  }

  getFreeTables(store: Store){
    let tables = [];
    for (let i = 0; i < store.tables.length; i++)
    {
      if (!store.tables[i].isBusy){
        tables.push(store.tables[i].numberId);
      }
    }
   return tables;
  }
  getFreeTablesComplete(store: Store){
    let tables = [];
    for (let i = 0; i < store.tables.length; i++)
    {
      if (!store.tables[i].isBusy){
        tables.push(store.tables[i]);
      }
    }
   return tables;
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
    return this.afs.doc<Store>('stores/' + id).valueChanges();
  }

  getStore(id: string){
    console.log("esto setea el storeUsed ", id);
    this.afs.collection("stores")
            .doc(id)
            .ref
            .get().then((x) => this.storeInUse = x.data());
            //.get().then((x) => console.log("este es el store", this , x.data()));
            // (function(doc) {
            //     if (doc.exists) {
            //         //console.log("store data:", doc.data());
            //         this.storeInUse =  doc.data();
            //     } else {
            //         //console.log("No such store!");
            //         return null;
            //     }
            // }).catch(function(error) {
            //     console.log("Error getting store:", error);
            // });
    }

    getStoreInUse(){
      console.log("este es el storeeeeeeeeeeeee ", this.storeInUse);
      return this.storeInUse;
    }

    update(store: Store) {
      return this.afs.doc('stores/' + store.id).update(store);
    }

}
