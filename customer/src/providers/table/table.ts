import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { TableOpening } from "../../models/tableOpening";
import { Table } from "../../models/table";
import { Store } from '../../models/store';
import { CartStore } from '../../models/cart-store';
import { StoreProvider } from "../store/store";
import { Observable } from "rxjs/Observable";
import moment from 'moment';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';

@Injectable()
export class TableProvider {
  private userId: string;
  private storeId: string;
  private bookingId: string;
  private tableOpened: TableOpening;
  private bookingCollection: AngularFirestoreCollection<TableOpening>;
  private tableOpeningCollection: AngularFirestoreCollection<TableOpening>;
  private tableCollection: AngularFirestoreCollection<Table>;
  tables: Observable<Table>;
  tablesOpening: Observable<TableOpening>;
  currentTableOpening : TableOpening;
  currentTableFamily: TableOpeningFamily;

  constructor(public afs: AngularFirestore,public storeProvider: StoreProvider) {

  }

  // find orders by userId, sort by created time
  init(userId) {
    this.userId = userId;
    this.tableOpeningCollection = this.afs.collection<TableOpening>('tableOpenings',
      ref => ref.where('userId', '==', this.userId));
  }

  getUserId(){
    return this.userId;
  }

  setCurrentTableOpening(tableOpening: TableOpening){
    this.currentTableOpening = tableOpening;
    return true;
  }



//TODO: ESTO HAY QUE CORREGIRLO URGENTE. HAY QUE NOTIFICAR A LA APP ADMIN Y MANDARLE EL NUMERO DE MESA A ABRIR!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
  setTableinUse(store: Store, tableNumber: number){
    store.tables[tableNumber-1].isBusy = true;
    this.afs.doc('stores/' + store.id).update(store).
      then((x) => this.storeProvider.setStoreAvailabilityFromTable(store));
  }

  getCurrentTableOpening(){
    return this.currentTableOpening;
  }

  setTableFree(store: Store, tableNumber: number){
    store.tables[tableNumber-1].isBusy = false;
    return this.afs.doc('stores/' + store.id).update(store).
      then((x) => this.storeProvider.setStoreAvailabilityFromTable(store));
  }

  //create new booking
  registerTableOpening(store: Store, tableOpening: TableOpening) {
    tableOpening.totalToPay = 0;
    tableOpening.waiterNeeded = false;
    let data = JSON.parse(JSON.stringify(tableOpening));

    return this.afs.collection<TableOpening>('tableOpenings').add(data)
    .then(docRef => {
    tableOpening.id = docRef.id;
    this.currentTableOpening = tableOpening;
    data = JSON.parse(JSON.stringify(tableOpening));
    this.afs.doc('tableOpenings/' + docRef.id).update(data);
    });
  }
  
  async registerTableOpeningFamily(store: Store, tableOpening: TableOpening){
    tableOpening.totalToPay = 0;
    tableOpening.waiterNeeded = false;
    let tableFamiliArray: Array<TableOpeningFamily>;
    let data;
    this.storeProvider.currentStore = store;
    let table = this.storeProvider.findTableInStoreById(tableOpening.tableNumber);
    if(table){
      if(table.isBusy){
       await this.getTableFamily(store.id,table.numberId).take(1).subscribe( res => {
          tableFamiliArray = res;
          if(tableFamiliArray.length==1){
              tableFamiliArray[0].tableOpenings[tableFamiliArray[0].tableOpenings.length] = 
              {tableOpeningId:this.currentTableOpening.id, closed:false, userId:tableOpening.userId};
              this.currentTableFamily = tableFamiliArray[0];
              data = JSON.parse(JSON.stringify(tableFamiliArray[0]));
              return this.afs.doc('tableOpeningFamily/' + tableFamiliArray[0].id).update(data);
          }else{
            return null;
          }
        });
      }else{
        let tableOpenings = [{tableOpeningId:this.currentTableOpening.id, closed:false, userId:tableOpening.userId}];
        data = JSON.parse(JSON.stringify(tableOpenings));
        return this.afs.collection<TableOpeningFamily>('tableOpeningFamily').add({
          storeId: store.id,
          closed: false,
          openedAt: tableOpening.openedAt,
          hostUserId: tableOpening.userId,
          createdAt: Date.now(),
          tableNumberId: tableOpening.tableNumber,
          totalToPay:0,
          tableOpenings:data,
          });
      }
    }
  }
  
   getFields(input, field1, field2) {
    var output = [];
    for (var i=0; i < input.length ; ++i)
        output.push(input[i][field1]);
        output.push(input[i][field2]);
    return output;
    }

    getCurrentTableOpeningFamily(){
      return this.currentTableFamily;
    }



  closeTableOpening(tableOpening: TableOpening, store:Store){
    let now = moment();
    let closedAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
    tableOpening.closed = true;
    tableOpening.closedAt = closedAt;
    this.updateTableFamilyWithTableOpening(tableOpening, store);
    let data = JSON.parse(JSON.stringify(tableOpening));
    return this.afs.doc('tableOpenings/' + tableOpening.id).update(data);
  }

  getTableFamily(storeId:string, tableId:Number){
       return this.afs.collection<TableOpeningFamily>('tableOpeningFamily', ref => ref.where('storeId', '==', storeId)
      .where('tableNumberId', '==', tableId).where('closed', '==', false)).snapshotChanges().map(actions => {
        return actions.map(a => {
          const data = a.payload.doc.data() as TableOpeningFamily;
          const id = a.payload.doc.id;
          console.log(data);
          return {id, ...data};
        });
      });
  }

  allTheOpenings(){
    return this.tableOpeningCollection.snapshotChanges().map(actions => {
      return actions.map(a =>  {
        const data = a.payload.doc.data() as TableOpening;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

  all() {
    return this.tableCollection.snapshotChanges().map(actions => {
      return actions.map(a =>  {
        const data = a.payload.doc.data() as Table;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

  // create new order
  addOrderToTableOpening(stores: Array<CartStore>, tableOpening: TableOpening, orderTotal: number) {
    let actualTotalPrice = tableOpening.totalToPay + orderTotal;
    tableOpening.totalToPay = actualTotalPrice;
    for (let i in stores) {
        if (stores[i].items.length > 0){
          tableOpening.orders.push({
            userId: this.userId,
            address: 'Null',
            items: stores[i].items,
            store: {
              id: stores[i].id,
              name: stores[i].name
            }
          });
        }
      }
    let data = JSON.parse(JSON.stringify(tableOpening));
    return this.afs.doc('tableOpenings/' + tableOpening.id).update(data);

  }



  setTableOpeningTotalToPay(tableOpening: TableOpening, totalToPay: number){
    tableOpening.totalToPay = totalToPay;
    let data = JSON.parse(JSON.stringify(tableOpening));
    return this.afs.doc('tableOpenings/' + tableOpening.id).update(data);
  }
  
  setTableOpeningAddTotalToPay(tableOpening: TableOpening, totalToPay: number){
    tableOpening.totalToPay += totalToPay;
    this.updateTableFamilyWithTableOpening(tableOpening, null);
    let data = JSON.parse(JSON.stringify(tableOpening));
    return this.afs.doc('tableOpenings/' + tableOpening.id).update(data);
  }

  updateTableFamilyWithTableOpening(tableOpening: TableOpening, store:Store){
    this.getTableFamily(tableOpening.storeId,tableOpening.tableNumber).take(1).subscribe( res => {
      let tableFamiliArray = res;
      let closed = true;
      let totalToPay = 0;
      if(tableFamiliArray.length==1){
          for(let to of tableFamiliArray[0].tableOpenings){
            if(to.userId == tableOpening.userId){
              totalToPay += tableOpening.totalToPay;
              to.closed = tableOpening.closed;
            }
            closed = closed && to.closed;
          }
          tableFamiliArray[0].closed = closed;
          tableFamiliArray[0].totalToPay = totalToPay;
          if(closed && store!=null){
            this.setTableFree(store,tableOpening.tableNumber);
          }
          let data = JSON.parse(JSON.stringify(tableFamiliArray[0]));
          return this.afs.doc('tableOpeningFamily/' + tableFamiliArray[0].id).update(data);
        }
    });
  }

  askForWaiter(tableOpening: TableOpening){
    tableOpening.waiterNeeded = true;
    let data = JSON.parse(JSON.stringify(tableOpening));
    return this.afs.doc('tableOpenings/' + tableOpening.id).update(data);
  }

  getCurrentTableOpeningFireBase(tableOpening){
      return this.afs.doc<TableOpening>('tableOpenings/' + tableOpening.id).valueChanges();
  }
}
