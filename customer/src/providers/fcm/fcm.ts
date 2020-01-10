import { Injectable } from '@angular/core';
import { Platform } from 'ionic-angular';
import { AngularFirestore } from 'angularfire2/firestore';
import { UserProvider } from '../user/user';


@Injectable()
export class FcmProvider {

  constructor(
    public afs: AngularFirestore,
    private platform: Platform,
    private userProvider: UserProvider
  ) {}

  async getToken(userId) { 
    let token;

    if (this.platform.is('android')) {
      token = await (<any>window).FirebasePlugin.getToken()
    } 
  
    if (this.platform.is('ios')) {
      token = await (<any>window).FirebasePlugin.getToken();
      await (<any>window).FirebasePlugingrantPermission();
    } 
    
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