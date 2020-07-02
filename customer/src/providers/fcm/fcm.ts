import { Injectable } from '@angular/core';
import { Firebase } from '@ionic-native/firebase';
import { Platform } from 'ionic-angular';
import { AngularFirestore } from 'angularfire2/firestore';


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
      this.firebaseNative.grantPermission().then(success=>{
        if(success){
          this.firebaseNative.getToken().then(t =>{
            console.log('TOKENNNNNNAINIANFIAENFIAEIFNAINFIANEF', t);
            token = t;
            this.saveTokenToFirestore(token, userId)
          });
        }
      });
    } 
    
    // return this.saveTokenToFirestore(token, userId);
  }

  private saveTokenToFirestore(token, userId) {
    console.log('AIEFNEIPOEGNIENIGPENAPGNPIAENGPIONAEIPNPSNROGINPRSG', token);
    if (!token) return;

    const devicesRef = this.afs.collection('devices')
  
    const docData = { 
      token,
      userId: userId,
    }
  
    return devicesRef.doc(token).set(docData)
  }
}