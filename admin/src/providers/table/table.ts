import { Injectable } from '@angular/core';
import { Table } from "../../models/table";
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Observable } from "rxjs/Observable";
import { StoreProvider } from "../store/store";

/*
  Generated class for the CategoryProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class TableProvider {
  private storeId: string;
  private tableCollection: AngularFirestoreCollection<Table>;
  tables: Observable<Table>;

  constructor(public afs: AngularFirestore,public storeProvider: StoreProvider) {
  console.log("creo el constructor");
  }

  init(storeId) {
    this.storeId = storeId;
    console.log(storeId);
    this.tableCollection = this.afs.collection<Table>('tables', ref => ref.where('storeId', '==', storeId).orderBy('numberId', 'asc'));
    console.log('Grabo la table collection' + this.tableCollection);
  }

  // get all tables
  all() {
    return this.tableCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Table;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

  getNewTableNumber(){
    // let count = this.tableCollection.length;
    //  console.log("mesas", this.all());
  }

  // add  table
  add(table: Table) {
    return this.tableCollection.add(table);
  }

  update(id, table: Table) {
    return this.afs.doc('tables/' + id).update(table);
  }

  remove(id) {
    return this.afs.doc('tables/' + id).delete();
  }

  checkStoreAvailability(storeId){
    let hasAvailability = false;
    this.tableCollection = this.afs.collection<Table>('tables', ref => ref.where('storeId', '==', storeId));
    this.tables = this.all();
    this.tables.subscribe(snapshot => {
      for (let i = 0; i < snapshot.length; i++)
      {
        if (!snapshot[i].isBusy){
          hasAvailability = true;
        }
      }
      let store = this.storeProvider.getCurrent();
      this.storeProvider.setStoreAvailability(store,hasAvailability );
      // return hasAvailability;

        // console.log('esta la categoria, id: ', snapshot)
    });
  }

}
