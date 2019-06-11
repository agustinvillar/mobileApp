import { Component } from '@angular/core';
import { Platform, AlertController, ToastController, MenuController, IonicApp } from 'ionic-angular';
import { ViewChild } from '@angular/core';
import { StatusBar } from '@ionic-native/status-bar';
import { SplashScreen } from '@ionic-native/splash-screen';
import { Firebase } from '@ionic-native/firebase';
import { AngularFireAuth } from "angularfire2/auth/auth";
import { FCM } from '@ionic-native/fcm';
import { mobiscroll } from '@mobiscroll/angular';
mobiscroll.settings = {
    theme: 'ios'
};
import Swal from 'sweetalert2'
declare let swal: any;

// import provider
import { UserProvider } from "../providers/user/user";
import { NotificationProvider } from "../providers/notification/notification";
import { MessagingProvider } from "../providers/messagingProvider";
import { NotificationUserProvider } from '../providers/notificationUser/notificationUser';

// import pages
import { HomePage } from '../pages/home/home';
import { HomeSelectorPage } from '../pages/homeSelector/homeSelector';
import { TableOpeningLandingPage } from '../pages/tableOpeningLanding/tableOpeningLanding';
import {AdminBookingCreatorPage} from '../pages/adminBookingCreator/adminBookingCreator';
import { CartPage } from '../pages/cart/cart';
import { SelectBookingPage } from '../pages/selectBooking/selectBooking';
import {OfferPage} from '../pages/offer/offer';
import { UserPage } from '../pages/user/user';
import { HelpPage } from '../pages/help/help';
import { SettingPage } from '../pages/setting/setting';
import { LoginPage } from '../pages/login/login';
import { OrdersPage } from '../pages/orders/orders';
import { Push, PushObject, PushOptions} from '@ionic-native/push';
import { FirebaseDatabase } from '@firebase/database-types';
import { AngularFirestore } from 'angularfire2/firestore';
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
  isShowing:boolean;
  firstLoad: boolean;
  prevOrder: any;
  isLoggedIn: boolean;
  statusIsOn: boolean;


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
    }
  ];

  constructor(public platform: Platform, statusBar: StatusBar,private splashScreen: SplashScreen, public alertCtrl: AlertController,
              public afAuth: AngularFireAuth, public userProvider: UserProvider, public notificationUserProvider: NotificationUserProvider,
              public notificationProvider: NotificationProvider, public push: Push,private fcm: FCM, public firebase: Firebase,
            public toastCtrl: ToastController, public msgService: MessagingProvider, private menuCtrl: MenuController, public afs: AngularFirestore) {
    platform.ready().then(() => {
      console.log("Arranca appcomponent ");
      let x = this.checkServerStatus();
      console.log("Estado ", x);
      this.isLoggedIn = false;
      statusBar.styleDefault();

      splashScreen.hide();


      // check for auth status
      this.isShowing = false;
      this.firstLoad = true;
      afAuth.authState.subscribe(authData => {
        // if user logged in

        if (authData) {
          console.log("DATA DE AUTENTICACION ");
          // set provider init data
          this.userProvider.initProviders(authData);
          this.userProvider.getCurrent().subscribe(user => {

            if (user) {
              console.log("USUARIO AUTENTICADO ");
                if (this.isLoggedIn == false){
                // set current user
                this.menuCtrl.swipeEnable(true);
                this.isLoggedIn = true;
                try {
                  this.msgService.initializeFirebase(user.id);
                } catch (error) {
                    console.log('fire push erro= ' + error);
                }
                if(this.userProvider.isMailVerified()){
                  this.user = user;
                  user.emailVerified= true;
                  this.userProvider.update(user);
                  this.userProvider.setCurrentUser(user);
                  if (this.user.firstLogin){
                    if(this.statusIsOn){
                    this.nav.setRoot(HomeSelectorPage);
                  }
                    else{
                      Swal({
                        type: 'info',
                        title: 'Problema con Base de Datos' ,
                        html: 'Error al conectarse con la base de datos. Intente mas tarde.'+
                        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
                        showCancelButton: false,
                        showConfirmButton: false,
                      });
                      let btn3 = document.getElementById("btnGiveOptionsAccept");
                      btn3.addEventListener("click", (e:Event) => {
                        Swal.close();
                      });
                    }
                  }
                  else{
                    this.afs.collection('settings').doc('PlatformStatus').ref.get().then(doc => {
                    let status = doc.data().statusMobileApp;
                    if(status){
                      this.nav.setRoot(HomePage);
                      }
                        else{
                          Swal({
                            type: 'info',
                            title: 'Problema con Base de Datos' ,
                            html: 'Error al conectarse con la base de datos. Intente mas tarde.'+
                            '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
                            showCancelButton: false,
                            showConfirmButton: false,
                          });
                          let btn3 = document.getElementById("btnGiveOptionsAccept");
                          btn3.addEventListener("click", (e:Event) => {
                            Swal.close();
                            this.nav.push(LoginPage);
                          });
                        }
                      });
                  }
                }else{
                  Swal({
                    type: 'error',
                    title: 'Su usuario no ha sido verificado, por favor revise su mail.',
                    showConfirmButton: true,
                    confirmButtonColor: '#4abdac',
                    confirmButtonText: 'Ok',
                  });
                  this.logout();
                }
                if(user.notificationsEnabled){
                    this.subNoti();
                    console.log("entro noti 2");
                  }else{
                    this.unSubNoti();
                }

              }
            } else {
              this.logout();
            }
          });
        } else {
          // no auth
          this.user = null;
          this.nav.setRoot(LoginPage);
          this.unSubNoti();
        }
      });
    });
  }

checkServerStatus(){
  console.log("entro  CHEQUEO");
  let serverStatusRef = this.afs.collection('settings').doc('PlatformStatus');
  serverStatusRef.ref.get().then(doc => {
    console.log("entro EN DATA");
      let status = doc.data().statusMobileApp;
      console.log("status del server ", status);
      return status;
    });
}

initializeFirebase() {
    if(!this.platform.is("core")) {
      this.firebase.subscribe("all");
      this.platform.is('android') ? this.initializeFirebaseAndroid() : this.initializeFirebaseIOS();
    }
  }

initializeFirebaseAndroid() {
    this.firebase.getToken().then(token => {});
    this.firebase.onTokenRefresh().subscribe(token => {})
    this.subscribeToPushNotifications();
  }

initializeFirebaseIOS() {
    this.firebase.grantPermission()
    .then(() => {
      this.firebase.getToken().then(token => {});
      this.firebase.onTokenRefresh().subscribe(token => {})
      this.subscribeToPushNotifications();
    })
    .catch((error) => {
      this.firebase.logError(error);
    });
  }

  subscribeToPushNotifications() {
    this.firebase.onNotificationOpen().subscribe((response) => {
      if(response.tap){
        //Received while app in background (this should be the callback when a system notification is tapped)
        //This is empty for our app since we just needed the notification to open the app
      }else{
        //received while app in foreground (show a toast)
        let toast = this.toastCtrl.create({
          message: response.body,
          duration: 3000
        });
        toast.present();
      }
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


  openPage(page) {
    // Reset the content nav to have just this page
    // we wouldn't want the back button to show in this scenario
    this.nav.setRoot(page.component);
  }

  viewAccount() {
    this.nav.setRoot(SettingPage);
  }

  // logout
  logout() {
    this.userProvider.logout().then(() => {
      this.user = null;
      this.unSubNoti();
    });
  }

  // subscribe for notifications
  subNoti() {

    // subscribe to notifications
    this.notiSubcriber = this.notificationUserProvider.getCurrent().subscribe(n => {
      let msg = "";
      let order = n.order;
      if (order != undefined && !this.firstLoad && !(this.prevOrder.createdAt == order.createdAt && this.prevOrder.status == order.status)){
          if(order.status == "servido"){
              msg = "¡Tu pedido está pronto!!"
          }else if(order.status == "preparando"){
             msg = "¡Tu pedido está siendo preparado!"
          }else if(order.status == "cancelado"){
            msg = "Tu pedido ha sido cancelado por el restaurante"
         }
          // show the notifications
          if(msg!=""){
            Swal({
              title: '<strong>'+msg+'</strong>',
              type: 'info',
              html:'Para ver mas detalles de tu pedido ve a ordenes'+
              '<br><br><div class="swalButtonContainer"><button id="btnSubNotiCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Salir' + '</button>' +
              '<button id="btnSubNotiOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Ver mis ordenes' + '</button><br></div>',
              showCancelButton: false,
              showConfirmButton: false,
            });
            let btn = document.getElementById("btnSubNotiOk");
            btn.addEventListener("click", (e:Event) => {
              Swal.close();
              this.nav.push(OrdersPage);
            });
            let btn2 = document.getElementById("btnSubNotiCancel");
            btn2.addEventListener("click", (e:Event) =>  Swal.close());
          }
      }
      this.prevOrder = order;
        this.firstLoad = false;
    });
  }


  unSubNoti() {
    if (this.notiSubcriber) {
      this.notiSubcriber.unsubscribe();
    }
  }
}
