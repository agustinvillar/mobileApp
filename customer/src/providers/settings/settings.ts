import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AngularFirestore } from 'angularfire2/firestore';
import { Events } from 'ionic-angular';
import { settings } from '../../models/settings';
import { platformstatus } from '../../models/platformstatus';
import { ShareTableNumber } from '../../models/shareTableNumber';
import firebase from 'firebase';

/*
  Generated class for the SettingsProvider provider.

  See https://angular.io/guide/dependency-injection for more info on providers
  and Angular DI.
*/
@Injectable()
export class SettingsProvider {
  private serverstatus: boolean;
  private numbers:Array<number>;
  private testingEnvironment: boolean;

  constructor(public http: HttpClient, public afs: AngularFirestore, public events: Events) {
  }
  serverStatus() {
    this.serverStatus2().subscribe(doc => {
      this.serverstatus = doc.statusMobileApp;
      this.events.publish('status', this.serverstatus);
      });
    }
  getServerStatus(){
    return  this.serverstatus;
  }
  serverStatus2() {
    return this.afs.collection('settings').doc<platformstatus>('PlatformStatus').valueChanges();
  }

  setTestingEnvironment(val){
    this.testingEnvironment = val;
  }
  getTestingEnvironment(){
    return this.testingEnvironment;
  }

  getOrderNumberAndIncrease(){
    const documentReference = this.afs.doc<settings>('settings/' + 'order');
    // running the transaction
    return new Promise((resolve, reject) => {
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let order= doc.data();
          let orderNumber = order.orderNumber;
          resolve(orderNumber);
          t.update(documentReference.ref, {
            orderNumber: order.orderNumber+1,
          });
        });
    });
  });
  }

  getShareNums() {
    return this.afs.collection('settings').doc<ShareTableNumber>('shareTableNumber').valueChanges();
  }
  addShareNums(num) {
    const documentReference = this.afs.doc<settings>('settings/' + 'shareTableNumber');
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let shareTable = doc.data();
          if(!shareTable.numbers || !shareTable.numbers.length){
            shareTable.numbers = [];
          }
          shareTable.numbers.push(num);
          t.update(documentReference.ref, {
            numbers:shareTable.numbers,
          });
        });
    }).then(res => {
    
    },
      err => {
        throw err;
      });
  }
}
