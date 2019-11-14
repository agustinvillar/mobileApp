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
        });
    }).then(
      err => console.error(err)
    );
  }

}
