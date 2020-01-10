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
      return this.saveTokenToFirestore(token, userId)
    }
    if (this.platform.is('ios')) {
      await (<any>window).FirebasePlugin.grantPermission();
      await (<any>window).FirebasePlugin.getToken((token) => {
        return this.saveTokenToFirestore(token, userId)
      }, function(error) {
        console.error(error);
      });
    }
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