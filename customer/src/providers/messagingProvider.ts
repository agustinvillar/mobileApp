import {Injectable} from '@angular/core';
// import {ApiService} from './api.service';
import {Firebase} from "@ionic-native/firebase";
import {Platform} from "ionic-angular";
import { LogProvider } from './log/log';
import { UserProvider } from './user/user';
import { GeneralProvider } from './API/general/general';
import { User } from '../models/user';

@Injectable()
export class MessagingProvider {

 userUid: any;
 user: User;

  constructor(private firebase: Firebase,
              public platform: Platform,public logProvider:LogProvider, public userProvider:UserProvider, public generalProvider: GeneralProvider) {
                userProvider.getCurrent().subscribe(user =>{
                  this.user = user;
                })
  }

  initializeFirebase(userUid) {
    this.userUid = userUid;
    if (!this.platform.is("core")) {
      this.firebase.subscribe("all");
      this.platform.is('android') ? this.initializeFirebaseAndroid() : this.initializeFirebaseIOS();
    }
  }

  initializeFirebaseAndroid() {
    this.firebase.getToken().then(token => {
      // this.saveTokenToFirestore(token);
    });
    this.firebase.onTokenRefresh().subscribe(token => {
      // this.saveTokenToFirestore(token);
    });
    this.subscribeToPushNotifications();
  }

  initializeFirebaseIOS() {
    this.firebase.grantPermission()
      .then(() => {
        this.firebase.getToken().then(token => {
          // this.saveTokenToFirestore(token);
        });
        this.firebase.onTokenRefresh().subscribe(token => {
          // this.saveTokenToFirestore(token);
        });
        this.subscribeToPushNotifications();
      })
      .catch((error) => {
        this.generalProvider.getServerIncremental().then(time =>{
          let errors = {
            error: error,
            date: time,
            userId:this.user.email,
            page:"MessagingProvider",
            function:"initializeFirebaseIOS L47",
            module:"mobileApp"
          }
          this.logProvider.addError(
            errors
          )
            this.generalProvider.logErrors(errors).then(res =>{
                return true;
            });
            this.generalProvider.sendErrorViaEmail(errors).then(res =>{
              return true;
            });
          });
      });
  }

  subscribeToPushNotifications() {
    this.firebase.onNotificationOpen().subscribe((response) => {
      if (response.tap) {
        //Received while app in background (this should be the callback when a system notification is tapped)
        //This is empty for our app since we just needed the notification to open the app
      } else {
        //received while app in foreground (show a toast)
      }
    });
  }

  // private saveTokenToFirestore(token) {
  //   if (!token) return;
  //
  //   const devicesRef = this.afs.collection('devices');
  //
  //   const docData = {
  //     token,
  //     userId: this.userUid,
  //   };
  //
  //   return devicesRef.doc(token).set(docData)
  // }
}
