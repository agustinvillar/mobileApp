import {Injectable} from '@angular/core';
import {Platform, ToastController} from "ionic-angular";
import { LogProvider } from './log/log';
import { UserProvider } from './user/user';
import { GeneralProvider } from './API/general/general';
import { User } from '../models/user';

@Injectable()
export class MessagingProvider {

 public user: User;
 public firebase;

  constructor(
    public platform: Platform,
    public logProvider:LogProvider, 
    public userProvider:UserProvider, 
    public toastCtrl: ToastController,
    public generalProvider: GeneralProvider) {

      this.platform.ready().then(() => {
        this.firebase = (<any>window).FirebasePlugin;
      });
  }

  initializeFirebase() {
      this.firebase.subscribe("all");
      this.platform.is('android') ? this.getTokenFirebase() : this.initializeFirebaseIOS();
  }


  getTokenFirebase(){

    this.firebase.getToken((token)=> {
      console.log(token);
      this.subscribeToPushNotifications();
    });

  }

  initializeFirebaseIOS() {
    this.firebase.hasPermission().then((permission) => {
      if (!permission.isEnabled) {
        this.firebase
          .grantPermission()
          .then(() => {
            this.getTokenFirebase();
          })
          .catch((e) => {
           console.error(e);
          });
      } else {
        this.getTokenFirebase();
      }
    });

  }

  subscribeToPushNotifications() {
    this.firebase.onMessageReceived((response) => {
      console.log(response);
      //received while app in foreground (show a toast)
      let toast = this.toastCtrl.create({
        message: response.body,
        duration: 3000,
      });
      toast.present();
    });
  }
}
