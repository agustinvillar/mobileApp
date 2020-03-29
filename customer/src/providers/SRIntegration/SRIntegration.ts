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

  async addTableOpening(store: Store, tableOpening: TableOpening, time) {
    let now = moment(time, 'YYYY-MM-DD HH:mm');
    let createdAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");

    const x = await this.apiStoreProvider.sendTableOpeningSR(store, tableOpening, time);
    console.log("Esto es lo que se va a guardar como ExternalTO: " + x);
    return this.afs.collection<ExternalTableOpening>('externalTableOpening').add({
      storeId: x.storeId,
      tableNumber: x.tableNumber,
      guestQuantity: x.guestQuantity,
      tableOpening: tableOpening,
      swIntegratorName: store.softName,
      responseCode: x.responseCode,
      closed: x.closed,
      createdAt: createdAt
    });
  }


}
