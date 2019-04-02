import { Injectable } from '@angular/core';
import { AngularFirestoreCollection, AngularFirestore } from "angularfire2/firestore";
import { Order } from "../../models/order";
import { NotificationUser } from "../../models/notificationUser";

/*
 Generated class for the NotificationProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
@Injectable()
export class NotificationUserProvider {
  private order: Order;
  private noti: NotificationUser;
  private userId: string;

  constructor(public afs: AngularFirestore) {
  }
  init(userId) {
    this.userId = userId;
  }

  // check for notifications by storeId
  getCurrent(){
    return this.afs.doc<NotificationUser>('notificationUser/' + this.userId).valueChanges();
  }

}
