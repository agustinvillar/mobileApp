import { Injectable } from '@angular/core';
import { Firebase } from '@ionic-native/firebase';
import { AngularFirestore } from 'angularfire2/firestore';
import firebase from 'firebase';
import { Platform } from 'ionic-angular';


@Injectable()
export class FcmProvider {

  constructor(
    public firebaseNative: Firebase,
    public afs: AngularFirestore,
    private platform: Platform
  ) {}

  async getToken(userId) { 
    let token;

    if (this.platform.is('android')) {
      token = await this.firebaseNative.getToken()
    } 
  
    if (this.platform.is('ios')) {
      token = await this.firebaseNative.getToken();
      const permission = await this.firebaseNative.hasPermission();          
      if (!permission) {
        await this.firebaseNative.grantPermission();
      }
    } 
    
    return this.saveTokenToFirestore(token, userId)
  }

  private async saveTokenToFirestore(token, userId) {
    if (!token) return; 
    
    const docData = { 
      token,
      userId: userId,
    };    
  
    const db = firebase.firestore();
    const devicesRef = db.collection('devices');
    const snapshot = await devicesRef.where('userId', '==', userId).get();
      snapshot.forEach(doc => {
        db.collection('devices').doc(doc.id).delete();
      });
      return devicesRef.doc(token).set(docData);
  }

}