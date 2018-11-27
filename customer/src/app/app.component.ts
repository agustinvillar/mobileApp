import { Component } from '@angular/core';
import { Platform, AlertController } from 'ionic-angular';
import { ViewChild } from '@angular/core';
import { StatusBar } from '@ionic-native/status-bar';
import { SplashScreen } from '@ionic-native/splash-screen';
import { AngularFireAuth } from "angularfire2/auth/auth";
import { FCM } from '@ionic-native/fcm';
import { mobiscroll } from '@mobiscroll/angular';
mobiscroll.settings = {
    theme: 'ios'
};
// import { Push,  PushToken} from '@ionic/cloud-angular';

// import provider
import { UserProvider } from "../providers/user/user";
import { NotificationProvider } from "../providers/notification/notification";

// import pages
import { HomePage } from '../pages/home/home';
import { HomeSelectorPage } from '../pages/homeSelector/homeSelector';
import { TableOpeningLandingPage } from '../pages/tableOpeningLanding/tableOpeningLanding';
// import {CategoriesPage} from '../pages/categories/categories';
import {AdminBookingCreatorPage} from '../pages/adminBookingCreator/adminBookingCreator';
import { CartPage } from '../pages/cart/cart';
import { SelectBookingPage } from '../pages/selectBooking/selectBooking';
import {OfferPage} from '../pages/offer/offer';
import { UserPage } from '../pages/user/user';
import { HelpPage } from '../pages/help/help';
import { SettingPage } from '../pages/setting/setting';
//import { NewsPage } from '../pages/news/news';
import { LoginPage } from '../pages/login/login';
//import { ChatsPage } from '../pages/chats/chats';
import { OrdersPage } from '../pages/orders/orders';
import { Push, PushObject, PushOptions} from '@ionic-native/push';
// end import pages

@Component({
  templateUrl: './app.html',
  queries: {
    nav: new ViewChild('content')
  }
})
export class MyApp {
  rootPage: any;
  user: any;
  nav: any;
  notiSubcriber: any;

  public pages = [
    {
      title: 'Inicio',
      icon: 'ios-home-outline',
      count: 0,
      component: HomeSelectorPage
    },

    {
     title: 'Mis Reservas',
     icon: 'ios-calendar-outline',
     count: 0,
     component: SelectBookingPage
     },

    /*
     {
     title: 'Categorias',
     icon: 'apps',
     count: 0,
     component: CategoriesPage
     },
*/
     // {
     // title: 'Favoritos',
     // icon: 'star-outline',
     // count: 0,
     // component: FavoritePage
     // },
    {
      title: 'Pedido Actual',
      icon: 'ios-restaurant-outline',
      count: 0,
      component: CartPage
    },
    {
      title: 'Ordenes Realizadas',
      icon: 'ios-time-outline',
      count: 0,
      component: OrdersPage
    },
    {
      title: 'Información Nutricional',
      icon: 'ios-help-outline',
      count: 0,
      component: OrdersPage
    },
     {
     title: 'Mis Cupones',
     icon: 'ios-trophy-outline',
     count: 0,
     component: OfferPage
     },

    {
      title: 'Ajustes',
      icon: 'ios-construct-outline',
      count: 0,
      component: SettingPage
    },
    {
      title: 'Ayuda?',
      icon: 'ios-help-circle-outline',
      count: 0,
      component: HelpPage
    },

    // {
    //   title: 'Contacto',
    //   icon: 'ios-information-circle-outline',
    //   count: 0,
    //   component: ContactPage
    // }

    // import menu
  ];

  constructor(platform: Platform, statusBar: StatusBar,private splashScreen: SplashScreen, public alertCtrl: AlertController,
              public afAuth: AngularFireAuth, public userProvider: UserProvider,
              public notificationProvider: NotificationProvider, public push: Push,private fcm: FCM) {
    platform.ready().then(() => {

        // //FCM notification
        // fcm.subscribeToTopic('all');
        // fcm.getToken().then(token=>{
        //     console.log(token);
        // })
        // fcm.onNotification().subscribe(data=>{
        //   if(data.wasTapped){
        //     console.log("Received in background");
        //   } else {
        //     console.log("Received in foreground");
        //   };
        // })
        // fcm.onTokenRefresh().subscribe(token=>{
        //   console.log(token);
        // });
        // //end notifications.



      // Okay, so the platform is ready and our plugins are available.
      // Here you can do any higher level native things you might need.
      console.log("no hay auth");
      statusBar.styleDefault();
      this.pushsetup();
      splashScreen.hide();
      // this.registerToken();
      // this.getNotifications();

      // check for auth status
      afAuth.authState.subscribe(authData => {
        // if user logged in
        if (authData) {
          // set provider init data
          this.userProvider.initProviders(authData);
          this.userProvider.getCurrent().take(1).subscribe(user => {
            if (user) {
              // set current user
              this.user = user;
              this.userProvider.setCurrentUser(user);
              console.log("firstLogin ", this.user.firstLogin);
              // if (this.user.hasTableOpened){
              //   this.nav.setRoot(TableOpeningLandingPage);
              //   this.subNoti();
              // }
              // else{
              //
              // }
              if (this.user.firstLogin){
              this.nav.setRoot(HomeSelectorPage);
            }
            else{
              this.nav.setRoot(HomeSelectorPage);
            }
              this.subNoti();
            } else {
              this.logout();
            }
          });
        } else { // no auth
          this.user = null;
          console.log("no hay auth");
          this.nav.setRoot(LoginPage);
          this.unSubNoti();
        }
      });
    });
  }

  pushsetup() {
    const options: PushOptions = {
     android: {
         senderID: 'here you SENDER IR from FCM'
     },
     ios: {
         alert: 'true',
         badge: true,
         sound: 'false'
     },
     windows: {}
  };

  const pushObject: PushObject = this.push.init(options);

    pushObject.on('notification').subscribe((notification: any) => {
      if (notification.additionalData.foreground) {
        let youralert = this.alertCtrl.create({
          title: 'New Push notification',
          message: notification.message
        });
        youralert.present();
      }
    });

    pushObject.on('registration').subscribe((registration: any) => {
       //do whatever you want with the registration ID
    });

    pushObject.on('error').subscribe(error => alert('Error with Push plugin' + error));
    }

  // private registerToken(){
  //   this.push.register().then((t: PushToken) => {
  //     return this.push.saveToken(t,{
  //       ignore_user: true
  //     });
  //   }).then((t: PushToken) => {
  //     console.log('Token saved:', t.token);
  //   });
  // }
  //
  // private getNotifications(){
  //   this.push.rx.notification()
  //   .subscribe((msg) => {
  //     alert(msg.title + ': ' + msg.text);
  //   });
  // }

  openPage(page) {
    // Reset the content nav to have just this page
    // we wouldn't want the back button to show in this scenario
    this.nav.setRoot(page.component);
  }

  viewAccount() {
    this.nav.setRoot(UserPage);
  }

  // logout
  logout() {
    this.userProvider.logout().then(() => {
      this.unSubNoti();
    });
  }

  // subscribe for notifications
  subNoti() {
    let isShowing = false;
    let notiCount = 0;
    let alert;

    // subscribe to notifications
    this.notiSubcriber = this.notificationProvider.all().subscribe(records => {
      console.log('notifications', records);
      // Only listen for new notifcation
      if (records.length > notiCount && !isShowing) {
        isShowing = true;
        // show the notifications

        alert = this.alertCtrl.create({
          title: 'Pedido Actualizado!',
          subTitle:  records.length + ' ordenes han sido actualizadas.',
          buttons: [
            {
              text: 'Ver',
              handler: data => {
                this.nav.setRoot(OrdersPage);
                // remove this notifications
                this.notificationProvider.removeAll(records);
                isShowing = false;
              }
            },
            {
              text: 'Cerrar',
              handler: data => {
                this.notificationProvider.removeAll(records);
                isShowing = false;
              }
            }
          ]
        });
        alert.present();
      }

      notiCount = records.length;
    });
  }

  unSubNoti() {
    if (this.notiSubcriber) {
      this.notiSubcriber.unsubscribe();
    }
  }
}
