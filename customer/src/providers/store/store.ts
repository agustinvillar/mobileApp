import { Injectable } from '@angular/core';
import { AngularFirestore } from "angularfire2/firestore";
import { Store } from "../../models/store";
import { Table } from "../../models/table";
import { Geolocation, Geoposition } from '@ionic-native/geolocation';
import { Events } from 'ionic-angular';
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
  currentStore: Store;
  constructor(public afs: AngularFirestore,private geolocation: Geolocation,public events: Events) {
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


 distance(lat1, lon1, lat2, lon2) {
  let p = 0.017453292519943295;    // Math.PI / 180
  let c = Math.cos;
  let a = 0.5 - c((lat2 - lat1) * p)/2 +
          c(lat1 * p) * c(lat2 * p) *
          (1 - c((lon2 - lon1) * p))/2;

  return 12742 * Math.asin(Math.sqrt(a)); // 2 * R; R = 6371 km
}

  async getTableByQRCode(code: string){
    await this.geolocation.getCurrentPosition().then( async (resp) => {
      let lat = resp.coords.latitude;
      let long = resp.coords.longitude;
      let distanceCalulated = 99999;
      this.currentStore = null;
     if(this.storeCollection){
      for(let store of this.storeCollection){


        if(distanceCalulated > this.distance(lat, long, store.lat, store.long) && this.distance(lat, long, store.lat, store.long)<0.5){
          this.currentStore = store;
          distanceCalulated = this.distance(lat, long, store.lat, store.long);
        }
      }
      this.events.publish('foundTableToOpenQR', this.findQRcodeInStoreTables(this.currentStore, code));
     }
     });
    }

    findQRcodeInStoreTables(store: Store, qrCode: string){
      let tables = this.getFreeTablesComplete(store);
      if(tables){
        for(let table of tables){
          if(table.qrCode==qrCode){
            return table;
          }
        }
      }
      return null;
    }

  

    update(store: Store) {
      return this.afs.doc('stores/' + store.id).update(store);
    }

}
