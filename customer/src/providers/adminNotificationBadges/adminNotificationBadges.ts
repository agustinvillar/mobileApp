import { Injectable } from '@angular/core';
import firebase from 'firebase';
import { AngularFirestore } from "angularfire2/firestore";
import { AdminNotificationBadges } from '../../models/adminNotificationBadges';
import * as Enums from '../enums';

/*
 Generated class for the NotificationProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
@Injectable()
export class AdminNotificationBadgesProvider {
  constructor(public afs: AngularFirestore) { }

  addNotificationBooking(storeId: string, status: string) {
    const documentReference = this.afs.doc<AdminNotificationBadges>('notificationBadges/' + storeId);
    
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          switch (status) {
            case Enums.bookingStatus.Creada:
              t.update(documentReference.ref, { 'bookNew' : doc.data().bookNew + 1 });
              break;
            case Enums.bookingStatus.Aceptada:
              t.update(documentReference.ref, { 'bookConf' : doc.data().bookConf + 1 });
              break;
            case Enums.bookingStatus.Cancelada: 
              t.update(documentReference.ref, { 'bookCanc' : doc.data().bookCanc + 1 });
              break;
            default:
              break;
          }
        })
    })
    .catch(error => console.log("Transaction failed: ", error));
  }

  addNotificationOrder(storeId: string, type: string) {
    const documentReference = this.afs.doc<AdminNotificationBadges>('notificationBadges/' + storeId);
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let badge = {};
          switch (type) {
            case Enums.orderType.TakeAway:
              badge = { 'orderTa' : doc.data().orderTa + 1 };
              break;
            case Enums.orderType.Reserva:
              badge = { 'orderBook' : doc.data().orderBook + 1 };
              break;
            case Enums.orderType.Mesa: 
              badge = { 'orderTo' : doc.data().orderTo + 1 };
              break;
          }
          t.update(documentReference.ref, badge);
        })
    })
    .catch(error => console.log("Transaction failed: ", error));
  }
}
