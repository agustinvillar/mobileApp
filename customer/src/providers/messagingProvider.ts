import { Injectable } from '@angular/core';
import { Platform, ToastController } from "ionic-angular";
import { LogProvider } from './log/log';
import { UserProvider } from './user/user';
import { GeneralProvider } from './API/general/general';
import { User } from '../models/user';
import { MENOO_SOUND } from './constants';
import { AnalyticsProvider } from './analytics/analytics';
import { LogEvents } from './enums';
import { TITLE_ORDER_CANCEL } from './messages';

@Injectable()
export class MessagingProvider {
    /**
     * declare user
     */
    public user: User;
    /**
     *declare firebase
     */
    public firebase: any;
    /**
     * init provider
     * @param platform 
     * @param logProvider 
     * @param userProvider 
     * @param toastCtrl 
     * @param generalProvider 
     */
    constructor(
        public platform: Platform,
        public logProvider: LogProvider,
        public userProvider: UserProvider,
        public toastCtrl: ToastController,
        public generalProvider: GeneralProvider,
        public analyticsProvider: AnalyticsProvider) {
        this.platform.ready().then(() => {
            this.firebase = (<any>window).FirebasePlugin;
        });
    }
    /**
     * ini firebase
     */
    initializeFirebase() {
        if (this.platform.is('cordova')) {
            this.firebase.subscribe("all");
            this.platform.is('android') ? this.getTokenFirebase() : this.initializeFirebaseIOS();
        }
    }
    /**
     * get Token
     */
    getTokenFirebase() {
        this.firebase.getToken(() => {
            this.subscribeToPushNotifications();
        });
    }
    /**
     * init Ios
     */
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
    /**
     * Received push
     */
    subscribeToPushNotifications() {
        this.firebase.onMessageReceived((response) => {
            this.playSpeechSound(MENOO_SOUND);
            if(response.title == TITLE_ORDER_CANCEL){
                this.analyticsProvider.logEvent(LogEvents.PUSH_CANCEL);
            }
            let toast = this.toastCtrl.create({
                message: response.body,
                duration: 3000,
            });
            toast.present();
        });
    }
    /**
     * Play Speech Sound
     * @param sound 
     */
    playSpeechSound(sound) {
        let audioToPlay = new Audio(sound);
        audioToPlay.play();
    }
}