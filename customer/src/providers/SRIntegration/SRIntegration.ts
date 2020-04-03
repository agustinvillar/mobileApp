import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { ExternalTableOpening } from "../../models/ExternalTableOpening";
import { Store } from '../../models/store';
import moment from 'moment';
import { TableOpening } from '../../models/tableOpening';
import { ApiStoreProvider } from '../API/apiStoreProvider';


@Injectable()
export class SRIntegrationProvider {
  private externalTableOpeningCollection: AngularFirestoreCollection<ExternalTableOpening>;

  constructor(public afs: AngularFirestore, public apiStoreProvider: ApiStoreProvider) {}

  init() {
    this.externalTableOpeningCollection = this.afs.collection<ExternalTableOpening>('externalTableOpening',
      ref => ref.where('active', '==', true));
  }

  all() {
    return this.externalTableOpeningCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as ExternalTableOpening;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

   addTableOpening(store: Store, tableOpening: TableOpening, time) {
    let now = moment(time, 'YYYY-MM-DD HH:mm');
    let createdAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
    return this.apiStoreProvider.sendTableOpeningSR(store, tableOpening, time).then((x) => {
      return this.afs.collection<ExternalTableOpening>('externalTableOpening').add({
          storeId: store.softId,
          tableNumber: tableOpening.tableNumber,
          guestQuantity: tableOpening.tableNumber,
          tableOpeningId: tableOpening.id,
          swIntegratorName: store.softName,
          responseCode: x.status,
          closed: false,
          createdAt: createdAt
      });
    });
  }


}
