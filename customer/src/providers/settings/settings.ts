import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import { Events } from 'ionic-angular';
import { settings } from '../../models/settings';
import { platformstatus } from '../../models/platformstatus';
import { ShareTableNumber } from '../../models/shareTableNumber';
import firebase from 'firebase';
import { Constants } from '../../models/constants';
import { ServicesProvided } from '../../models/ServicesProvided';
import { MoodInPlace } from '../../models/MoodInPlace';

/*
  Generated class for the SettingsProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class SettingsProvider {
  private serverstatus: boolean;
  private numbers: Array<number>;
  private bookingTimeLimitFromNow: number;
  private defaultTAMaring: number;

  constructor(public afs: AngularFirestore, public events: Events) {
  }


  getConstantsOnce() {
    return this.afs.collection('settings').doc<Constants>('constants').valueChanges().take(1).subscribe(res => {
      this.bookingTimeLimitFromNow = res.bookingTimeLimitFromNow;
      this.defaultTAMaring = res.defaultTAMaring;
    });
  }

  getConstantBookingTimeLimit() {
    return this.bookingTimeLimitFromNow;
  }

  getDefaultTAMaring() {
    return this.defaultTAMaring;
  }

  serverStatus() {
    this.serverStatus2().subscribe(doc => {
      this.serverstatus = doc.statusMobileApp;
      this.events.publish('status', this.serverstatus);
    });
  }
  getServerStatus() {
    return this.serverstatus;
  }
  serverStatus2() {
    return this.afs.collection('settings').doc<platformstatus>('PlatformStatus').valueChanges();
  }

  getOrderNumberAndIncrease() {
    const documentReference = this.afs.doc<settings>('settings/' + 'order');
    // running the transaction
    return new Promise((resolve, reject) => {
      return firebase.firestore().runTransaction(t => {
        return t.get(documentReference.ref)
          .then(doc => {
            let order = doc.data();
            let orderNumber = order.orderNumber;
            resolve(orderNumber);
            t.update(documentReference.ref, {
              orderNumber: order.orderNumber + 1,
            });
          });
      });
    });
  }

  getShareNums() {
    return this.afs.collection('settings').doc<ShareTableNumber>('shareTableNumber').valueChanges();
  }

  removeShareNum(code) {
    const documentReference = this.afs.doc<settings>('settings/' + 'shareTableNumber');
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let shareTable = doc.data();
          if (!shareTable.numbers || !shareTable.numbers.length) {
            shareTable.numbers = [];
          } else {
            shareTable.numbers = shareTable.numbers.filter(num => {
              return num != code;
            });
          }
          t.update(documentReference.ref, {
            numbers: shareTable.numbers,
          });
        });
    });
  }

  addShareNums(num) {
    const documentReference = this.afs.doc<settings>('settings/' + 'shareTableNumber');
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let shareTable = doc.data();
          if (!shareTable.numbers || !shareTable.numbers.length) {
            shareTable.numbers = [];
          }
          shareTable.numbers.push(num);
          t.update(documentReference.ref, {
            numbers: shareTable.numbers,
          });
        });
    }).then(res => {

    },
      err => {
        throw err;
      });
  }
  
  getServicesProvided(){
    return this.afs.collection('settings').doc<ServicesProvided>('ServicesProvided').valueChanges();
  }
  getMoodInPlace(){
    return this.afs.collection('settings').doc<MoodInPlace>('Ambience').valueChanges();
  }
}
