import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { OfferCupon } from "../../models/offerCupon";


@Injectable()
export class OfferCuponProvider {
  private userId: string;
  private offerCuponsCollection: AngularFirestoreCollection<OfferCupon>;

  constructor(public afs: AngularFirestore) {

  }

  // find orders by userId, sort by created time
  init() {
    this.offerCuponsCollection = this.afs.collection<OfferCupon>('offerCupons',
      ref => ref.where('active', '==', true));
  }

  all() {
    return this.offerCuponsCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as OfferCupon;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

}
