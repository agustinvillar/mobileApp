import { Injectable } from '@angular/core';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { Bookings } from "../../models/bookings";
import { CartStore } from '../../models/cart-store';
import { Store } from '../../models/store';
import moment from 'moment';

/*
 Generated class for the OrderProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
@Injectable()
export class BookingProvider {
  private userId: string;
  private storeId: string;
  private bookingCollection: AngularFirestoreCollection<Bookings>;

  constructor(public afs: AngularFirestore) {

  }

  // find orders by userId, sort by created time
  init(userId) {
    this.userId = userId;

    this.bookingCollection = this.afs.collection<Bookings>('bookings',
      ref => ref.where('userId', '==', this.userId).orderBy('createdAt', 'desc'));

  }

  randomise(min, max) {
        return Math.floor(Math.random() * (max - min)) + min;
    }

  // mark order as reviewed
  cancelBooking(bookingId) {
    return this.afs.doc('bookings/' + bookingId).update({'bookingState': 'cancelada'});
  }

  caduceBooking(bookingId){
    return this.afs.doc('bookings/' + bookingId).update({'bookingState': 'caducada'});
  }

//TODO:: Esto no puede ser asi... tiene que ser un estado "eliminada", que filtre por eso... se ve luego
  deleteBooking(bookingId) {
  console.log("va a eliminar booking",bookingId);
    return this.afs.doc('bookings/' + bookingId).delete();
  }

  getNewBookingNumber(){
    let orderSettingDocRef = this.afs.collection('settings').doc('order');
    orderSettingDocRef.ref.get().then(doc => {
      if (doc.exists) {
        return doc.data().orderNumber + 1;
      }
      else{
        return this.randomise(10000, 99999);
        /*
          ▒▒▒▒▒▒▒▒▄▄▄▄▄▄▄▄▒▒▒▒▒▒▒▒ 
          ▒▒▒▒▒▄█▀▀░░░░░░▀▀█▄▒▒▒▒▒ 
          ▒▒▒▄█▀▄██▄░░░░░░░░▀█▄▒▒▒ 
          ▒▒█▀░▀░░▄▀░░░░▄▀▀▀▀░▀█▒▒ 
          ▒█▀░░░░███░░░░▄█▄░░░░▀█▒ 
          ▒█░░░░░░▀░░░░░▀█▀░░░░░█▒ 
          ▒█░░░░░░░░░░░░░░░░░░░░█▒ 
          ▒█░░██▄░░▀▀▀▀▄▄░░░░░░░█▒ 
          ▒▀█░█░█░░░▄▄▄▄▄░░░░░░█▀▒ 
          ▒▒▀█▀░▀▀▀▀░▄▄▄▀░░░░▄█▀▒▒ 
          ▒▒▒█░░░░░░▀█░░░░░▄█▀▒▒▒▒ 
          ▒▒▒█▄░░░░░▀█▄▄▄█▀▀▒▒▒▒▒▒ 
          ▒▒▒▒▀▀▀▀▀▀▀▒▒▒▒▒▒▒▒▒▒▒▒▒
        */
      }
    });
  }

  //create new booking
  add(store: Store, bookingDate: string, bookingHour: string, guestQuantity: number, observations: string) {
    console.log("Empieza a agregar booking");
    let now = moment();
    let createdAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
        return this.afs.collection<Bookings>('bookings').add({
          userId: this.userId,
          bookingDate: bookingDate,
          bookingHour: bookingHour,
          bookingNumber: this.randomise(10000, 99999),
          guestQuantity: Number(guestQuantity),
          bookingObservations: observations,
          bookingState: 'creada',
          createdAt : createdAt,
          store: {
            id: store.id,
            name: store.name,
            city: store.city,
            address: store.address,
            closes: store.closes,
            hasAvailability : store.hasAvailability,
            lat: store.lat,
            long: store.long,
            open: store.open,
            photo: store.photo,
            rating: store.rating
          }
        });
    }

  all() {
    return this.bookingCollection.snapshotChanges().map(actions => {
      return actions.map(a =>  {
        const data = a.payload.doc.data() as Bookings;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

}
