import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AngularFirestoreCollection, AngularFirestore } from 'angularfire2/firestore';
import { BookingDebt } from '../../models/bookingDebt';

/*
  Generated class for the BookingdebtProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class BookingdebtProvider {
  private userId: string;
  private bookingdebtCollection: AngularFirestoreCollection<BookingDebt>;

  constructor(public http: HttpClient, public afs: AngularFirestore) {
  }

  init(){
    this.bookingdebtCollection = this.afs.collection<BookingDebt>('bookingDebt', 
    ref => ref.where('active', '==', true));
  }

  all() {
    return this.bookingdebtCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as BookingDebt;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

}
