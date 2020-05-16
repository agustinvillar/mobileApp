import { Injectable } from '@angular/core';
import { Firebase } from '@ionic-native/firebase';
import { Platform } from 'ionic-angular';
import { AngularFirestore } from 'angularfire2/firestore';

declare let HMSPush: any;


@Injectable()
export class FcmProvider {

  constructor(
    public firebaseNative: Firebase,
    public afs: AngularFirestore,
    private platform: Platform
  ) { }

  async getToken(userId) {
    let token;

    console.log(HMSPush.getToken);
    HMSPush.getToken(success => {
    }, error => {
      token = error;
    return this.saveTokenToFirestore(token, userId)
    });
  }

  private saveTokenToFirestore(token, userId) {
    debugger;
    if (!token) return;

    const devicesRef = this.afs.collection('devices')

    const docData = {
      token,
      userId: userId,
    }

    return devicesRef.doc(token).set(docData)
  }
}