import { Injectable } from '@angular/core';
import { Firebase } from '@ionic-native/firebase';
import { Platform } from 'ionic-angular';
import { AngularFirestore } from 'angularfire2/firestore';
import firebase from 'firebase';

declare let HMSPush: any;


@Injectable()
export class FcmProvider {

  constructor(
    public firebaseNative: Firebase,
    public afs: AngularFirestore,
    private platform: Platform
  ) { }

  async getToken(){
    return new Promise<string>((resolve, reject)=>{
      let token;
      HMSPush.getToken(success => {
        console.log(success);
        token = success;
        resolve(success);
      }, error => {
        resolve(error)
        console.log(error);
      });
    })
  }

  saveTokenToFirestore(token, userId) {
    if (!token) return;

    const devicesRef = this.afs.collection('devices')

    const docData = {
      token,
      userId: userId,
    }

    return devicesRef.doc(token).set(docData)
  }

}