import {Injectable} from '@angular/core';
// import {ApiService} from './api.service';
import {Firebase} from "@ionic-native/firebase";
import {Platform} from "ionic-angular";
import { LogProvider } from './log/log';
import { UserProvider } from './user/user';
import { GeneralProvider } from './API/general/general';
import { User } from '../models/user';
import { ErrorLog } from '../models/ErrorLog';
import { AngularFirestore } from 'angularfire2/firestore';

@Injectable()
export class MessagingProvider {

 userUid: any;
 user: User;
 firebasePlugin;

  constructor(private firebase: Firebase, private afs: AngularFirestore,
              public platform: Platform,public logProvider:LogProvider, public userProvider:UserProvider, public generalProvider: GeneralProvider) {
  }

  initializeFirebase(userUid) {
    this.firebasePlugin = (<any>window).FirebasePlugin;
    this.userUid = userUid;
    if (!this.platform.is("core")) {
      this.firebasePlugin.subscribe("all");
      this.platform.is('android') ? this.initializeFirebaseAndroid() : this.initializeFirebaseIOS();
    }
    this.userProvider.getCurrent().subscribe(user =>{
      this.user = user;
    })
  }

  initializeFirebaseAndroid() {
    this.firebasePlugin.getToken().then(token => {
      this.saveTokenToFirestore(token);
    });
    this.firebasePlugin.onTokenRefresh().subscribe(token => {
      this.saveTokenToFirestore(token);
    });
    this.subscribeToPushNotifications();
  }

  initializeFirebaseIOS() {    
    this.firebase.hasPermission().then(permission => {
        if (!permission) {            
          this.firebasePlugin.grantPermission()
            .then(() => {
              this.firebasePlugin.getToken().then(token => {
                this.saveTokenToFirestore(token);
              });
              this.firebasePlugin.onTokenRefresh().subscribe(token => {
                // this.saveTokenToFirestore(token);
              });
              this.subscribeToPushNotifications();
            })
            .catch(e => {
              const error: ErrorLog = {
                error: JSON.stringify(e),
                userId: this.user.email,
                page: "MessagingProvider",
                function: "initializeFirebaseIOS L47",
                module: "mobileApp"
              }
              this.logProvider.addError(error);
              this.logProvider.logErrors(error);
              this.logProvider.sendErrorViaEmail(error);
            });
        }
    });
  }

  subscribeToPushNotifications() {
    this.firebasePlugin.onMessageReceived().subscribe((response) => {
      if (response.tap) {
        //Received while app in background (this should be the callback when a system notification is tapped)
        //This is empty for our app since we just needed the notification to open the app
      } else {
        //received while app in foreground (show a toast)
      }
    });
  }

  private saveTokenToFirestore(token) {
    if (!token) return;
  
    const devicesRef = this.afs.collection('devices');
  
    const docData = {
      token,
      userId: this.userUid,
    };
  
    return devicesRef.doc(token).set(docData)
  }
}
