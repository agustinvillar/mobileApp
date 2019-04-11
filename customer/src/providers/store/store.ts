import { Injectable } from '@angular/core';
import { AngularFirestore } from "angularfire2/firestore";
import { Store } from "../../models/store";
import { Table } from "../../models/table";
import { Geolocation, Geoposition } from '@ionic-native/geolocation';
import * as firebase from 'firebase';

/*
 Generated class for the StoreProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
@Injectable()
export class StoreProvider {
  items: any;
  storeInUse: any;
  storeCollection:  Array<Store>;
  constructor(public afs: AngularFirestore,private geolocation: Geolocation) {
    this.items = [
            {title: 'Panta Rei'},
            {title: 'Bar Rodo'}
        ]
        this.all().take(1).subscribe( res => {
          this.storeCollection = res;
        });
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
    }
  
    getStoreInUse(){
      return this.storeInUse;
    }
  
  async getStoreAsync(id : string){
    let store = await this.afs.collection("stores")
      .doc(id).ref.get()
    return store;
  }
 checkDistanceFromStore(){
  this.geolocation.getCurrentPosition().then((resp) => {
    let lat = resp.coords.latitude;
    let long = resp.coords.longitude;
    let distanceCalulated = 99999;
    let currentStore: Store = null;
   
     console.log("mi colection",this.storeCollection);
    for(let store of this.storeCollection){
      if(distanceCalulated< this.distance(lat, long, store.lat, store.long) && distanceCalulated<0.5){
        currentStore = store;
      }
      distanceCalulated = this.distance(lat, long, store.lat, store.long);
    }
   return currentStore;
  });
  return null;
 }

 distance(lat1, lon1, lat2, lon2) {
  let p = 0.017453292519943295;    // Math.PI / 180
  let c = Math.cos;
  let a = 0.5 - c((lat2 - lat1) * p)/2 +
          c(lat1 * p) * c(lat2 * p) *
          (1 - c((lon2 - lon1) * p))/2;

  return 12742 * Math.asin(Math.sqrt(a)); // 2 * R; R = 6371 km
}

  getTableByQRCode(code: string){
    let store = this.checkDistanceFromStore();
    console.log(store);
    if(store!= null){
      return this.afs.collection<Table>('stores/'+store.id+'tables',
      ref => ref.where('qrCode', '==', code)).snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as Table;
          const id = a.payload.doc.id;
          return {id, ...data};
        });
      });
      }
    }
  

    update(store: Store) {
      return this.afs.doc('stores/' + store.id).update(store);
    }

}
