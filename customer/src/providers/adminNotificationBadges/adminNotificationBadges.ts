import { Injectable } from '@angular/core';
import firebase from 'firebase';
import { AngularFirestore, AngularFirestoreDocument } from "angularfire2/firestore";
import { AdminNotificationBadges } from '../../models/adminNotificationBadges';
import * as Enums from '../enums';


@Injectable()
export class AdminNotificationBadgesProvider {
  constructor(public afs: AngularFirestore) { }

  getDocumentReference(storeId: string): AngularFirestoreDocument<AdminNotificationBadges> {
    return this.afs.doc<AdminNotificationBadges>('notificationBadges/' + storeId);
  }

  addNotificationBooking(storeId: string, status: string): Promise<void> {
    const documentReference = this.getDocumentReference(storeId);
    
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
    .catch(error => console.log("AddNotificationBooking Transaction failed: ", error));
  }

  addNotificationOrder(storeId: string, type: string, quantity: number): Promise<void> {
    const documentReference = this.getDocumentReference(storeId);
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let badge = {};
          switch (type) {
            case Enums.orderType.TakeAway:
              badge = { 'orderTa' : doc.data().orderTa + quantity };
              break;
            case Enums.orderType.Reserva:
              badge = { 'orderBook' : doc.data().orderBook + quantity };
              break;
            case Enums.orderType.Mesa: 
              badge = { 'orderTo' : doc.data().orderTo + quantity };
              break;
          }
          t.update(documentReference.ref, badge);
        })
    })
    .catch(error => console.log("AddNotificationOrder Transaction failed: ", error));
  }

  addNotificationTableActivity(storeId: string): Promise<void> {
    const documentReference = this.getDocumentReference(storeId);
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          t.update(documentReference.ref, { 'tableActivity' : doc.data().tableActivity + 1 });
        })
    })
    .catch(error => console.log("AddNotificationTableActivity Transaction failed: ", error));
  }
}
