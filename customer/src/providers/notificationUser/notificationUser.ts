import { Injectable } from '@angular/core';
import { AngularFirestore } from "angularfire2/firestore";
import { NotificationUser } from "../../models/notificationUser";
import { map } from 'rxjs/operators/map';

@Injectable()
export class NotificationUserProvider {
  private userId: string;

  constructor(public afs: AngularFirestore) {}

  init(userId) {
    this.userId = userId;
  }
  
  getUserNotifications(){    
    return this.afs.collection<NotificationUser>(
      'notificationUser', ref => ref.where('userId', '==', this.userId)
    ).snapshotChanges().pipe(
      map(actions => actions.map(a => {
        const data = a.payload.doc.data() as NotificationUser;
        const id = a.payload.doc.id;
        return { id, ...data };
      }))
    );
  }

  deleteNotification(notification: NotificationUser) {
    return this.afs.doc('notificationUser/' + notification.id).delete();
  }
}
