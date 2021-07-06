import { Injectable } from '@angular/core';
import { AngularFirestoreCollection, AngularFirestore } from "angularfire2/firestore";
import { OrderNotification } from "../../models/order-notification";
import { SoundNotification } from '../../models/soundNotification';

/*
 Generated class for the NotificationProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
@Injectable()
export class NotificationProvider {
  private notiCollection: AngularFirestoreCollection<OrderNotification>;
  private userId: string;

  constructor(public afs: AngularFirestore) {
  }

  // find notifications by userId
  init(userId) {
    this.userId = userId;
    this.notiCollection = this.afs.collection<OrderNotification>('notifications/' + this.userId + '/orders');
  }
  destroy(){
    this.userId = "";
    this.notiCollection = null;
  }

  all() {
    return this.notiCollection.snapshotChanges().map(actions => {
      return actions.map(a => {
        const data = a.payload.doc.data() as OrderNotification;
        const id = a.payload.doc.id;
        return {id, ...data};
      });
    });
  }

  remove(id) {
    this.afs.doc('notifications/' + this.userId + '/orders/' + id).delete();
  }

  removeAll(notifications) {
    notifications.forEach(notification => {
      this.remove(notification.id);
    });
  }

  addSoundNotification(storeId, type, date, tableNumber){
    this.afs.collection<SoundNotification>('soundNotifications/' + storeId + '/storeNotifications/').add({
      type: type,
      tableNumber:tableNumber,
      date:date,
    })
  }
}
