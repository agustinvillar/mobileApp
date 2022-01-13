import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import { Events } from 'ionic-angular';
import { settings } from '../../models/settings';
import { platformstatus } from '../../models/platformstatus';
import { ShareTableNumber } from '../../models/shareTableNumber';
import firebase from 'firebase/app';
import 'firebase/firestore';
import { Constants } from '../../models/constants';
import { ServicesProvided } from '../../models/ServicesProvided';
import { MoodInPlace } from '../../models/MoodInPlace';
import { HomeList } from '../../models/homeList';
import { GeneralProvider } from '../../providers/API/general/general';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { LogProvider } from '../log/log';
import { APP_VERSION } from '../constants';
import { BehaviorSubject } from 'rxjs';
import { ErrorLog } from '../../models/ErrorLog';

@Injectable()
export class SettingsProvider {
  private serverstatus: boolean;
  private bookingTimeLimitFromNow: number;
  private defaultTAMaring: number;
  private minAllowedVersion: string
  private surcharge: number;
  private surchargeEnabled: boolean;
  public homeListsSubject: BehaviorSubject<HomeList[]>= new BehaviorSubject<HomeList[]>([]);
  constructor(
      public afs: AngularFirestore, public events: Events, private generalProvider: GeneralProvider,
      private logProvider: LogProvider, private commonCodeProvider: CommonCodeProvider
  ) {
      this.listenConstants();
  }
  listenConstants() {
      this.afs.collection('settings').doc<Constants>('constants').valueChanges().subscribe(res => {
          if (res) {
              this.surcharge = res.surcharge;
              this.surchargeEnabled = res.surchargeEnabled;
          }
      });
  }
  async getHomeLists(data: {
      city: string,
      department: string
  }) {
      try {
          let lists = await this.generalProvider.getHomeLists(data) as HomeList[];
          for (const list of lists) {
              list.listItems = this.commonCodeProvider.getRandomItems(list.listItems, list.listItems.length);
          }
          this.homeListsSubject.next(lists);
      } catch (error) {
          const err: ErrorLog = {
              error: JSON.stringify(error),
              extraData: error,
              page: "SettingsProvider",
              function: "getHomeLists",
              module: "mobileApp",
              type: 'getHomeLists'
          }
          this.logProvider.addError(err);
      }
  }
  getConstantsOnce() {
      return new Promise((resolve) => {
          this.afs.collection('settings').doc<Constants>('constants').valueChanges().take(1).subscribe(res => {
              if (res) {
                  this.bookingTimeLimitFromNow = res.bookingTimeLimitFromNow;
                  this.defaultTAMaring = res.defaultTAMaring;
                  this.minAllowedVersion = res.ANDROID_VERSION;
              }
              resolve(null);
          });
      })
  }
  getCurrentMinVersion() {
      let splitCurrentVersionArray = APP_VERSION.split('.');
      let minAllowedArray
      if (this.minAllowedVersion) {
          minAllowedArray = this.minAllowedVersion.split('.');
      } else {
          minAllowedArray = APP_VERSION.split('.');
      }
      let current = splitCurrentVersionArray[0] + splitCurrentVersionArray[1] + splitCurrentVersionArray[2]
      let min = minAllowedArray[0] + minAllowedArray[1] + minAllowedArray[2];
      return Number(current) >= Number(min);
  }
  getConstantBookingTimeLimit() {
      return this.bookingTimeLimitFromNow;
  }
  getSurchargeEnabled() {
      return this.surchargeEnabled;
  }
  getDefaultTAMaring() {
      return this.defaultTAMaring;
  }
  getSurcharge() {
      if (this.surchargeEnabled == undefined) return 0;
      if (this.surchargeEnabled == false) return 0;
      return this.surcharge;
  }
  serverStatus() {
      this.serverStatus2().subscribe(doc => {
          if (doc) {
              this.serverstatus = doc.statusMobileApp;
              this.events.publish('status', this.serverstatus);
          }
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
  getIMMAuthorization(): Promise<boolean>{
      return new Promise((resolve) => {
          this.afs.collection('settings').doc<Constants>('constants').valueChanges().take(1).subscribe(res => {
              resolve(res.IMMAuthorizationActive);
          });
      })
  }
  getAndroidVersion(): Promise<string>{
      return new Promise((resolve) => {
          this.afs.collection('settings').doc<Constants>('constants').valueChanges().take(1).subscribe(res => {
              resolve(res.ANDROID_VERSION);
          });
      })
  }
  getIOSVersion(): Promise<string>{
      return new Promise((resolve) => {
          this.afs.collection('settings').doc<Constants>('constants').valueChanges().take(1).subscribe(res => {
              resolve(res.IOS_VERSION);
          });
      })
  }
  getCouponAsk(): Promise<boolean>{
      return new Promise((resolve) => {
          this.afs.collection('settings').doc<Constants>('constants').valueChanges().take(1).subscribe(res => {
              resolve(res.couponAsk);
          })
      })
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
      }).then(() => {},
          err => {
              throw err;
          });
  }
  getServicesProvided() {
      return this.afs.collection('settings').doc<ServicesProvided>('ServicesProvided').valueChanges();
  }
  getMoodInPlace() {
      return this.afs.collection('settings').doc<MoodInPlace>('Ambience').valueChanges();
  }
}