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
  ) {}

  async getToken(userId) {
    let token;

    console.log(HMSPush.getToken);
HMSPush.getToken(success =>{
  console.log('no entraaaaa', success);
},error=>{
  console.log('aca tampoco xddd', error);
},getToken=>{
  console.log('no se que estoy haciendo ya', getToken);
},HMSPush=>{
  console.log('asdasf', HMSPush);
});
  
    // if (this.platform.is('ios')) {
    //   token = await this.firebaseNative.getToken();
    //   await this.firebaseNative.grantPermission();
    // } 
    
    return this.saveTokenToFirestore(token, userId)
  }

  private saveTokenToFirestore(token, userId) {
    if (!token) return;

    const devicesRef = this.afs.collection('devices')
  
    const docData = { 
      token,
      userId: userId,
    }
  
    return devicesRef.doc(token).set(docData)
  }
}