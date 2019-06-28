import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { TableOpening } from "../../models/tableOpening";
import { Table } from "../../models/table";
import { Store } from '../../models/store';
import { CartStore } from '../../models/cart-store';
import { StoreProvider } from "../store/store";
import { Observable } from "rxjs/Observable";
import { Events } from 'ionic-angular';
import moment from 'moment';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { User } from '../../models/user';
import { TableOpeningRefMemory } from '../../models/tableOpeningFamilyRefMemory';
import { resolveForwardRef } from '@angular/compiler/src/util';
import { OrderProvider } from '../order/order';

@Injectable()
export class TableProvider {
  private userId: string;
  private userName: string;
  private tableOpeningCollection: AngularFirestoreCollection<TableOpening>;
  private tableFamilyCollection: AngularFirestoreCollection<TableOpeningFamily>;
  private tableCollection: AngularFirestoreCollection<Table>;
  tables: Observable<Table>;
  tablesOpening: Observable<TableOpening>;
  currentTableOpening: TableOpening;
  currentTableFamily: TableOpeningFamily;
  

  constructor(public afs: AngularFirestore, public storeProvider: StoreProvider, public events: Events, public orderProvider: OrderProvider) {

  }

  // find orders by userId, sort by created time
  init(userId, userName) {
    this.userId = userId;
    this.userName = userName;
    this.tableOpeningCollection = this.afs.collection<TableOpening>('tableOpenings',
      ref => ref.where('userId', '==', this.userId));
    this.getTableFamilyOpenFromUser();
  }

  all() {
    return this.tableCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as Table;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }

  destroy(){
    this.userId = "";
    this.tableOpeningCollection = null;
  }


  allTheOpenings() {
    return this.tableOpeningCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as TableOpening;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }

  askForWaiter(tableOpeningFamily: TableOpeningFamily) {
    tableOpeningFamily.waiterNeeded = true;
    console.log("mi tableOpeningFamily",tableOpeningFamily.id)
    let data = JSON.parse(JSON.stringify(tableOpeningFamily));
    return this.afs.doc('tableOpeningFamily/' + tableOpeningFamily.id).update(data);
  }


 async closeTableOpening(tableOpening: TableOpening, store: Store) {
    let now = moment();
    let closedAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
    tableOpening.closed = true;
    tableOpening.closedAt = closedAt;
    await this.updateTableFamilyWithTableOpening(tableOpening, store, 0);
    console.log("mi tableopeningFamily", this.currentTableFamily);
    let data = JSON.parse(JSON.stringify(tableOpening));
    this.setCurrentTableOpeningFamily(null);
    this.setCurrentTableOpening(null);
    return this.afs.doc('tableOpenings/' + tableOpening.id).update(data);
  }

  getThisUsersTableOpeningInFamily(){
    for(let tableOpening of this.currentTableFamily.tableOpenings){
      if(tableOpening.userId == this.userId && !tableOpening.closed){
        this.getCurrentTableOpeningById(tableOpening.tableOpeningId).subscribe( tOpening => {
          this.orderProvider.getOrdersForTable(tOpening).subscribe(ordersToPay => {
            tOpening.orders= ordersToPay;
            this.currentTableOpening = tOpening;
            this.events.publish("FoundCurrentTableOpening", this.currentTableOpening);
          });
        });
      }
    }
  }

  getCurrentTableOpening() {
    return this.currentTableOpening;
  }

  getCurrentTableOpeningById(id) {
    return this.afs.doc<TableOpening>('tableOpenings/' + id).valueChanges();
  }
  getCurrentTableOpeningFireBase(tableOpening) {
    return this.afs.doc<TableOpening>('tableOpenings/' + tableOpening.id).valueChanges();
  }

  getCurrentTableOpeningFamily() {
    return this.currentTableFamily;
  }
  

  getFields(input, field1, field2) {
    var output = [];
    for (var i = 0; i < input.length; ++i)
      output.push(input[i][field1]);
    output.push(input[i][field2]);
    return output;
  }

  

  getTableByCode(numberId: number, storeId:string, tableOpeningFamily: TableOpeningFamily){
    this.setCurrentTableOpeningFamily(tableOpeningFamily);
    this.storeProvider.get(storeId).take(1).subscribe(store => {
      this.storeProvider.setCurrentStore(store);
      this.events.publish('foundTableToOpenQR', this.storeProvider.findTableInStoreById(numberId));
  });
} 

  getTableByQRCode(code: string) {
    let codeDecoded = atob(code);
    let codeDecodedArray = codeDecoded.split("_");
    let storeId = "";
    if (codeDecodedArray[2]) {
      this.getTableFamilyFromId(codeDecodedArray[0]).take(1).subscribe(res => {
        this.getTableByCode(Number(codeDecodedArray[1]), res.storeId, res);  
      });
    } else {
      this.getTableByCode(Number(codeDecodedArray[1]), codeDecodedArray[0], null);  
    }
  }

  getTableByShortCode(code: string) {
    let foundMyTable = false;
    this.returnAllOpenedTableFamily().take(1).subscribe(tablesFamily => {
      let length = tablesFamily.length;
      console.log(tablesFamily);
      if(tablesFamily && tablesFamily!=null){
        for (let i = 0; i<length; i++) {
          console.log(tablesFamily[i]);
          if(tablesFamily[i].shortCode == code){
            foundMyTable = true;
            this.getTableByCode(tablesFamily[i].tableNumberId, tablesFamily[i].storeId,tablesFamily[i]);  
          }
          if(i==length-1 && !foundMyTable){
            this.events.publish('foundTableToOpenQR',null);
          }
        }
      }else{
        this.events.publish('foundTableToOpenQR',null);
      }
     
    });
  }

  getTableFamily(storeId: string, tableId: Number) {
    return this.afs.collection<TableOpeningFamily>('tableOpeningFamily', ref => ref.where('storeId', '==', storeId)
      .where('tableNumberId', '==', tableId).where('closed', '==', false)).snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as TableOpeningFamily;
          const id = a.payload.doc.id;
          return { id, ...data };
        });
      });
  }

  getTableFamilyFromId(id: string) {
    return this.afs.doc<TableOpeningFamily>('tableOpeningFamily/' + id).valueChanges();
  }

  getTableFamilyOpenFromUser() {
    this.returnAllOpenedTableFamily().take(1).subscribe(tablesFamily => {
      for (let table of tablesFamily) {
        for (let opening of table.tableOpenings) {
          if (this.userId == opening.userId && !opening.closed) {
            this.setCurrentTableOpeningFamily(table);
            console.log("mi current family es", table.id);
            this.events.publish("FoundTableFamily", table);
            return;
          }
        }
      }
    });
  }



  

  
/*   sortTableOpeningFamilyByCreatedDate(){
    this.arrayOfOpenFamilyOpenings.sort((n1,n2) =>  {
      if(n2.createdAt<n1.createdAt){return -1;}
      if(n2.createdAt>=n1.createdAt){return 1;}
      return  Math.abs(n1.createdAt) - Math.abs(n2.createdAt);
    });
  } */

  getUserId() {
    return this.userId;
  }
  istHost(){
    return this.currentTableFamily.hostUserId == this.userId;
  }
  //create new booking
  registerTableOpening(store: Store, tableOpening: TableOpening) {
    tableOpening.totalToPay = 0;
    let data = JSON.parse(JSON.stringify(tableOpening));

    return this.afs.collection<TableOpening>('tableOpenings').add(data)
      .then(docRef => {
        tableOpening.id = docRef.id;
        this.currentTableOpening = tableOpening;
        data = JSON.parse(JSON.stringify(tableOpening));
        this.afs.doc('tableOpenings/' + docRef.id).update(data);
      });
  }

  registerTableOpeningFamily(store: Store, tableOpening: TableOpening, tableOpeningFamily: TableOpeningFamily) {
    tableOpening.totalToPay = 0;
    let data;
    this.storeProvider.currentStore = store;
   
    let table = this.storeProvider.findTableInStoreById(tableOpening.tableNumber);
    if (table) {
      if (tableOpeningFamily != null) {
        tableOpeningFamily =  this.getTableFamilyFromId(tableOpeningFamily.id).take(1).subscribe( res => {
          tableOpeningFamily = res;
          tableOpeningFamily.tableOpenings[tableOpeningFamily.tableOpenings.length] =
          { tableOpeningId: this.currentTableOpening.id, closed: false, userId: tableOpening.userId, userName: this.userName, totalToPay: 0};  
          let alreadyInList = false;
          for(let to of tableOpeningFamily.tableOpenings){
            if(to.userId == tableOpening.userId){ alreadyInList = true;}
          }
          if(!alreadyInList && tableOpeningFamily.guestQuantity<tableOpeningFamily.tableOpenings.length){
            tableOpeningFamily.guestQuantity = tableOpeningFamily.tableOpenings.length;
          }  
          tableOpeningFamily.newUser = true;
          tableOpeningFamily.activeGuestQuantity++;
          this.setCurrentTableOpeningFamily(tableOpeningFamily);
          this.updateTableOpeningFamily(tableOpeningFamily);
        });

      } else {
        let tableOpenings = [{ tableOpeningId: this.currentTableOpening.id, closed: false, userId: tableOpening.userId, totalToPay: 0}];
        data = JSON.parse(JSON.stringify(tableOpenings));
        return this.afs.collection<TableOpeningFamily>('tableOpeningFamily').add({
          storeId: store.id,
          closed: false,
          openedAt: tableOpening.openedAt,
          hostUserId: tableOpening.userId,
          createdAt: Date.now(),
          tableNumberId: tableOpening.tableNumber,
          totalToPay: 0,
          tableOpenings: data,
          guestQuantity:tableOpening.guestQuantity,
          activeGuestQuantity:tableOpening.guestQuantity
        });
      }
    }
  }



  private returnAllOpenedTableFamily() {
    this.tableFamilyCollection = this.afs.collection<TableOpeningFamily>('tableOpeningFamily',
      ref => ref.where('closed', '==', false).orderBy('createdAt', 'desc'));
    return this.tableFamilyCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as TableOpeningFamily;
        const id = a.payload.doc.id;
        return { id, ...data };
      });
    });
  }

  setCurrentTableOpening(tableOpening: TableOpening) {
    this.currentTableOpening = tableOpening;
    return true;
  }
  setCurrentTableOpeningFamily(tableOpeningFamily: TableOpeningFamily) {
    this.currentTableFamily = tableOpeningFamily;
  }

  setTableFree(store: Store, tableNumber: number) {
    store.tables[tableNumber - 1].isBusy = false;
    return this.afs.doc('stores/' + store.id).update(store).
      then((x) => this.storeProvider.setStoreAvailabilityFromTable(store));
  }


  //TODO: ESTO HAY QUE CORREGIRLO URGENTE. HAY QUE NOTIFICAR A LA APP ADMIN Y MANDARLE EL NUMERO DE MESA A ABRIR!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
  setTableinUse(store: Store, tableNumber: number) {
    store.tables[tableNumber - 1].isBusy = true;
    this.afs.doc('stores/' + store.id).update(store).
      then((x) => this.storeProvider.setStoreAvailabilityFromTable(store));
  }

  setTableOpeningTotalToPay(tableOpening: TableOpening, totalToPay: number) {
    tableOpening.totalToPay = totalToPay;
    let data = JSON.parse(JSON.stringify(tableOpening));
    return this.afs.doc('tableOpenings/' + tableOpening.id).update(data);
  }

  setTableOpeningAddTotalToPay(tableOpening: TableOpening, totalToPay: number) {
    tableOpening.totalToPay += totalToPay;
    console.log("mi TableOpening", totalToPay);
    console.log("mi TableOpening tot", tableOpening.totalToPay);
    this.updateTableFamilyWithTableOpening(tableOpening, null, totalToPay);
    let data = JSON.parse(JSON.stringify(tableOpening));
    return this.afs.doc('tableOpenings/' + tableOpening.id).update(data);
  }

  subscribeToCurrentTableOpeningFamily(){
      return this.getTableFamilyFromId(this.currentTableFamily.id);
  }

  updateTableFamilyWithTableOpening(tableOpening: TableOpening, store: Store, totalToPay: number) {
    this.getTableFamily(tableOpening.storeId, tableOpening.tableNumber).take(1).subscribe(res => {
      if(res != undefined || res!=null){
        let tableFamiliArray = res;
        let closed = true;
        let changeHost = false;
        tableFamiliArray[0].totalToPay = 0;
        if (tableFamiliArray.length == 1) {
          if(tableFamiliArray[0].hostUserId == tableOpening.userId && tableFamiliArray[0].tableOpenings.length>1 
            && tableOpening.closed){
            changeHost = true;
          }
          if(tableOpening.closed){
            tableFamiliArray[0].activeGuestQuantity--;
          }
          for (let to of tableFamiliArray[0].tableOpenings) {
            if (to.tableOpeningId == tableOpening.id) {
              if(tableOpening.closed && !to.closed){
                to.closed = true;
                tableFamiliArray[0].newUser = false;
              }
                to.totalToPay += totalToPay;
            }
            if(changeHost){       
                if(!to.closed){
                  tableFamiliArray[0].hostUserId = to.userId;
                  changeHost = false;
                }
            }
            closed = closed && to.closed;
            tableFamiliArray[0].totalToPay += to.totalToPay;
          }
          console.log("mi total To PAY",  tableFamiliArray[0].totalToPay);
          if(closed){
            let now = moment();
            let closedAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
            tableFamiliArray[0].closedAt = closedAt;
            tableFamiliArray[0].closed = closed;
          }else{
            this.setCurrentTableOpeningFamily(tableFamiliArray[0]);
          }
          if (closed && store != null) {
            this.setTableFree(store, tableOpening.tableNumber);
          }
          
          let data = JSON.parse(JSON.stringify(tableFamiliArray[0]));
          return this.afs.doc('tableOpeningFamily/' + tableFamiliArray[0].id).update(data);
        }
      }
    });
  }

  updateTableOpeningFamily(tableOpeningFamily: TableOpeningFamily) {
    let data = JSON.parse(JSON.stringify(tableOpeningFamily));
    return this.afs.doc('tableOpeningFamily/' + tableOpeningFamily.id).update(data);
  }
}
