import { Component } from '@angular/core';
import { Platform, AlertController, ToastController, MenuController, Events, Toast, ModalController, IonicApp } from 'ionic-angular';
import { ViewChild } from '@angular/core';
import { StatusBar } from '@ionic-native/status-bar';
import { SplashScreen } from '@ionic-native/splash-screen';
import { Firebase } from '@ionic-native/firebase';
import { mobiscroll } from '@mobiscroll/angular';
import { Storage } from '@ionic/storage';
import { timer } from 'rxjs/observable/timer';
mobiscroll.settings = {
  theme: 'ios'
};
import Swal from 'sweetalert2'
declare let swal: any;

// import provider
import { UserProvider } from "../providers/user/user";
import { BehaviorSubject } from "rxjs/Rx";
import { MessagingProvider } from "../providers/messagingProvider";
import { NotificationUserProvider } from '../providers/notificationUser/notificationUser';

// import pages
import { HomeSelectorPage } from '../pages/homeSelector/homeSelector';
import { CartPage } from '../pages/cart/cart';
import { SelectBookingPage } from '../pages/selectBooking/selectBooking';
import { OfferPage } from '../pages/offer/offer';
import { HelpPage } from '../pages/help/help';
import { SettingPage } from '../pages/setting/setting';
import { LoginPage } from '../pages/login/login';
import { OrdersPage } from '../pages/orders/orders';
import { Push, PushObject, PushOptions } from '@ionic-native/push';
import { SettingsProvider } from '../providers/settings/settings';
import { NotificationProvider } from '../providers/notification/notification';

import * as firebase from 'firebase';
import { timeInterval } from 'rxjs/operator/timeInterval';

import { FirebaseDatabase } from '@firebase/database-types';
import { providerDef } from '@angular/core/src/view';
import { AngularFireAuth } from 'angularfire2/auth';
import { TableProvider } from '../providers/table/table';
import { TableOpeningFamily } from '../models/tableOpeningFamily';
import { NetworkunavailablePage } from '../pages/networkunavailable/networkunavailable';
import { Network } from '@ionic-native/network';
import { LandingPage } from '../pages/landing/landing';
import { StoreProvider } from '../providers/store/store';
import { TableOpeningLandingPage } from '../pages/tableOpeningLanding/tableOpeningLanding';
import { CloseTableCheckoutPage } from '../pages/closeTableCheckout/closeTableCheckout';
import { CloseTablePage } from '../pages/closeTable/closeTable';
import { HomePage } from '../pages/home/home';
import { SplashPage } from '../pages/splash/splash';
import { Geolocation } from '@ionic-native/geolocation';
import { LocationerrorPage } from '../pages/locationerror/locationerror';
import { Diagnostic } from 'ionic-native';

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
  showSplash = true;
  nav: any;
  notiSubcriber: any;
  isShowing: boolean;
  public connected: BehaviorSubject<boolean> = new BehaviorSubject(true);
  private connectionToast: Toast;
  private subscribedToNetworkStatus: boolean = false;
  firstLoad: boolean;
  prevOrder: any;
  isLoggedIn: boolean;
  serverStatus: boolean;
  tableOpeningFamily: TableOpeningFamily;
  lastExecutedNotification:number;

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
  

  constructor(public platform: Platform, statusBar: StatusBar, private splashScreen: SplashScreen, public alertCtrl: AlertController,
    public afAuth: AngularFireAuth, public userProvider: UserProvider, public notificationUserProvider: NotificationUserProvider,
    public notificationProvider: NotificationProvider, public push: Push, public firebase: Firebase, private network: Network,

    public toastCtrl: ToastController, public msgService: MessagingProvider, private menuCtrl: MenuController, public events: Events,
    public settingsProvider: SettingsProvider, public storage: Storage, private tableProvider: TableProvider, 
    public storeProvider: StoreProvider, private geolocation: Geolocation,
    public modalCtrl: ModalController,public diagnostic: Diagnostic) {
    platform.ready().then(() => {
      this.setSubscriptions();
      statusBar.styleDefault();
      let splash = modalCtrl.create(SplashPage);
      splash.present();
      // check for auth status
      this.isShowing = false;
      this.firstLoad = true;
      afAuth.authState.subscribe(authData => {
        // if user logged in
        if (authData) {
          // set provider init data
          this.userProvider.initProviders(authData);
          this.userProvider.getCurrent().subscribe(user => {
            if (user) {
              // set current user
              this.geolocation.getCurrentPosition().then((resp) => {
                user.lat = resp.coords.latitude;
                user.long = resp.coords.longitude;
              },err =>{
                console.log("geolocation err",err);
              });
              if(platform.is('android') || platform.is('ios')){
                let successCallBack = (isAuthorized) => { console.log('Autorizado ', isAuthorized);
                if(isAuthorized == false){
                  Swal({
                    type: 'info',
                    title: 'Activar Localizacion',
                    html: 'Para poder usar la aplicación debe de dar permisos de ubicación, actívelos en opciones de la aplicación. Esto es necesario para reservar y abrir mesas en restaurantes, saber la distancia a los mismos, etc.'+
                    '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnRed roundedButton">' + 'Activar Ubicación' + '</button>' +
                    '<button id="btnGiveOptionsCancel" type="button" role="button" class="customSwalBtnGreen roundedButton">' + 'Cancel' + '</button><br></div>',
                    showCancelButton: false,
                    showConfirmButton: false,
                    allowOutsideClick: false,
                  });
                  let btn = document.getElementById("btnGiveOptionsOk");
                  btn.addEventListener("click", (e:Event) => {
                    if(platform.is('android')){
                      Diagnostic.requestLocationAuthorization();
                    }
                    if(platform.is('ios')){
                      cordova.plugins.diagnostic.requestLocationAuthorization(function(status){
                        switch(status){
                            case cordova.plugins.diagnostic.permissionStatus.NOT_REQUESTED:
                                console.log("Permission not requested");
                                break;
                            case cordova.plugins.diagnostic.permissionStatus.DENIED_ALWAYS:
                                console.log("Permission denied");
                                break;
                            case cordova.plugins.diagnostic.permissionStatus.GRANTED:
                                console.log("Permission granted always");
                                break;
                            case cordova.plugins.diagnostic.permissionStatus.GRANTED_WHEN_IN_USE:
                                console.log("Permission granted only when in use");
                                break;
                        }
                    }, function(error){
                        console.error(error);
                    }, cordova.plugins.diagnostic.locationAuthorizationMode.ALWAYS);
                    }
                    Swal.close();
                  });
                  let btn2 = document.getElementById("btnGiveOptionsCancel");
                  btn2.addEventListener("click", (e:Event) => {
                    this.nav.setRoot(LocationerrorPage);
                    Swal.close();
                  });
                }
                else{
                  Swal.close();
                } 
              }
                  let errorcallBack = (e) => console.log('error',e);
                  Diagnostic.isLocationAvailable().then(successCallBack).catch(errorcallBack);
                  platform.resume.subscribe(()=>{
                    let successCallBack = (isAuthorized) => { console.log('Autorizado ', isAuthorized);
                    if(isAuthorized == false){
                      Swal({
                        type: 'info',
                        title: 'Activar Localizacion',
                        html: 'Para poder usar la aplicación debe de dar permisos de ubicación, actívelos en opciones de la aplicación. Esto es necesario para reservar y abrir mesas en restaurantes, saber la distancia a los mismos, etc.'+
                        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnRed roundedButton">' + 'Activar Ubicación' + '</button>' +
                        '<button id="btnGiveOptionsCancel" type="button" role="button" class="customSwalBtnGreen roundedButton">' + 'Cancel' + '</button><br></div>',
                        showCancelButton: false,
                        showConfirmButton: false,
                        allowOutsideClick: false,
                      });
                      let btn = document.getElementById("btnGiveOptionsOk");
                      btn.addEventListener("click", (e:Event) => {
                        if(platform.is('android')){
                          Diagnostic.requestLocationAuthorization();
                        }
                        if(platform.is('ios')){
                          cordova.plugins.diagnostic.requestLocationAuthorization(function(status){
                            switch(status){
                                case cordova.plugins.diagnostic.permissionStatus.NOT_REQUESTED:
                                    console.log("Permission not requested");
                                    break;
                                case cordova.plugins.diagnostic.permissionStatus.DENIED_ALWAYS:
                                    console.log("Permission denied");
                                    break;
                                case cordova.plugins.diagnostic.permissionStatus.GRANTED:
                                    console.log("Permission granted always");
                                    break;
                                case cordova.plugins.diagnostic.permissionStatus.GRANTED_WHEN_IN_USE:
                                    console.log("Permission granted only when in use");
                                    break;
                            }
                        }, function(error){
                            console.error(error);
                        }, cordova.plugins.diagnostic.locationAuthorizationMode.ALWAYS);
                        }
                      });
                      let btn2 = document.getElementById("btnGiveOptionsCancel");
                      btn2.addEventListener("click", (e:Event) => {
                        this.nav.setRoot(LocationerrorPage);
                        Swal.close();
                      });
                    }
                    else{
                      Swal.close();
                    }
                   }
                      let errorcallBack = (e) => console.log('error',e);
                      Diagnostic.isLocationAvailable().then(successCallBack).catch(errorcallBack);
                  });
              }


              if(this.userProvider.getCurrentUser() && this.userProvider.getCurrentUser().currentSession != user.currentSession){
                console.log("Mi current session cambio y es?",  user.currentSession);
                this.logout();
              }

              this.userProvider.setCurrentUser(user);

              this.menuCtrl.swipeEnable(!user.morose);
              if (!this.userProvider.isLoggedIn()) {
                try {
                  this.msgService.initializeFirebase(user.id);
                } catch (error) {
                  console.log('fire push erro= ' + error);
                }
                if (this.userProvider.isMailVerified()) {
                  if(this.firstLoad){
                    this.userProvider.registerCurrentSession();
                    this.firstLoad = false;
                  }
                  this.user = user;
                  user.emailVerified = true;
                  // this.userProvider.update(user);
                  this.userProvider.setLoggedIn();
                  this.userProvider.setCurrentUser(user);
                  if(user.morose){
                    this.nav.push(CloseTableCheckoutPage, {morose: user.debt});
                  }else{
                    this.checkTableOpeningFamily();
                    this.nav.setRoot(LandingPage);
                    this.checkDatabase();
                  }
                }
                else {
                  Swal({
                    type: 'error',
                    title: 'Su usuario no ha sido verificado, por favor revise su mail.',
                    showConfirmButton: true,
                    confirmButtonColor: '#4abdac',
                    confirmButtonText: 'Ok',
                  });
                  this.logout();
                }
              }else{
                if(this.firstLoad){
                  this.userProvider.registerCurrentSession();
                  this.firstLoad = false;
                }
                if(user.morose){
                  this.nav.push(CloseTableCheckoutPage, {morose: user.debt});
                }
                this.checkTableOpeningFamily();
                this.user = user;
                this.userProvider.setLoggedIn();
                this.userProvider.setCurrentUser(user);
                this.nav.setRoot(LandingPage);
                this.firstLoad = false;
              }
              if (user.notificationsEnabled) {
                this.subNoti();
              } else {
                this.unSubNoti();
              }
            } else {
              this.logout();
              this.nav.setRoot(LoginPage);
            }
          });
         
        } else {
          // no auth
          this.user = null;
          this.nav.setRoot(LoginPage);
          this.unSubNoti();
        }
        settingsProvider.serverStatus();
      });
    });
    events.subscribe('photo:Updated', (userphoto) => {
      this.user = userphoto
    });
  }
  ionViewWillEnter() {
    this.menuCtrl.swipeEnable(true);
  }

  checkTableOpeningFamily() {
    if (this.user && this.user.currentFamilyOpened && this.user.currentFamilyOpened != "") {
      this.tableProvider.getTableFamilyFromId(this.user.currentFamilyOpened).take(1).subscribe(tf => {
        this.tableProvider.setId(this.user.currentFamilyOpened);
        this.setTableFamilyAndRedirect(tf);
      });
    }
      this.events.subscribe('FoundTableFamily', (tableFamily) => {
        this.setTableFamilyAndRedirect(tableFamily);
      });
  }

  setTableFamilyAndRedirect(tableFamily) {
    if (tableFamily && tableFamily != null) {
      this.tableOpeningFamily = tableFamily;
      if (!this.tableOpeningFamily.closed) {
        this.tableProvider.setCurrentTableOpeningFamily(tableFamily);
        this.tableProvider.getThisUsersTableOpeningInFamily();
        this.events.subscribe('FoundCurrentTableOpening', (openedTable) => {
          if (openedTable != undefined && openedTable != null) {
            this.tableProvider.getTableFamilyFromId(this.tableProvider.getTfId()).subscribe(tf => {
              if (tf.closed) {
                let subs= this.storeProvider.get(this.tableOpeningFamily.storeId).subscribe( st => {
                  subs.unsubscribe();
                  let store = st;
                  this.nav.setRoot(CloseTablePage, { store: store, tableOpening: null, consumption: false })
                })
              }
            });
            this.events.unsubscribe('FoundCurrentTableOpening');
            this.nav.setRoot(TableOpeningLandingPage, { tableOpening: openedTable, tableOpeningFamily: this.tableOpeningFamily });
          }
        });
      }
    } else {
      this.nav.setRoot(LandingPage);
    }
  }

  checkDatabase() {
    this.events.subscribe('status', (serverstatus) => {
      this.serverStatus = serverstatus;
      if (serverstatus == false) {
        this.isLoggedIn = false;
        this.userProvider.logout();
        this.nav.push(LoginPage);
        this.databaseError();
        this.events.unsubscribe('status');
      }
    });
  }
  public setSubscriptions() {
    if (!this.subscribedToNetworkStatus && this.platform.is("cordova")) {
      this.subscribedToNetworkStatus = true;

      if ("none" === this.network.type) {
        this.nav.setRoot(NetworkunavailablePage);
      }

      this.network.onConnect().subscribe((val) => {
        this.connected.next(true);

      });
      this.network.onchange().subscribe((val) => {
        // console.log("Network onchange", val);
      });
      this.network.onDisconnect().subscribe((val) => {
        this.connected.next(false);
        this.nav.setRoot(NetworkunavailablePage);
      });
    }

  }

  databaseError() {
    Swal({
      type: 'info',
      title: 'Problema con Base de Datos',
      html: 'Error al conectarse con la base de datos. Intente mas tarde.' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn3 = document.getElementById("btnGiveOptionsAccept");
    btn3.addEventListener("click", (e: Event) => {
      Swal.close();
    });
  }
  initializeFirebase() {
    if (!this.platform.is("core")) {
      this.firebase.subscribe("all");
      this.platform.is('android') ? this.initializeFirebaseAndroid() : this.initializeFirebaseIOS();
    }
  }

  initializeFirebaseAndroid() {
    this.firebase.getToken().then(token => { });
    this.firebase.onTokenRefresh().subscribe(token => { })
    this.subscribeToPushNotifications();
  }

  initializeFirebaseIOS() {
    this.firebase.grantPermission()
      .then(() => {
        this.firebase.getToken().then(token => { });
        this.firebase.onTokenRefresh().subscribe(token => { })
        this.subscribeToPushNotifications();
      })
      .catch((error) => {
        this.firebase.logError(error);
      });
  }

  subscribeToPushNotifications() {
    this.firebase.onNotificationOpen().subscribe((response) => {
      if (response.tap) {
        //Received while app in background (this should be the callback when a system notification is tapped)
        //This is empty for our app since we just needed the notification to open the app
      } else {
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
    if(!(page.title=="Inicio" && this.tableProvider.getCurrentTableOpeningFamily())){
      this.nav.setRoot(page.component);
    }else{
      this.checkTableOpeningFamily();
    }
  }

  viewAccount() {
    this.nav.setRoot(SettingPage);
  }

  // logout
  logout() {
    this.userProvider.logout().then(() => {
      this.user = null;
      this.firstLoad = true;
      this.unSubNoti();
    });
  }

  // subscribe for notifications
  subNoti() {
    // subscribe to notifications
    this.notiSubcriber = this.notificationUserProvider.getCurrent().subscribe(n => {
      let msg = "";
      let order = n.order;
      if (order != undefined && !this.firstLoad && !(this.prevOrder && (this.prevOrder.createdAt == order.createdAt && this.prevOrder.status == order.status))) {
        if (order.status == "servido") {
          msg = "¡Tu pedido está pronto!!"
        } else if (order.status == "preparando") {
          msg = "¡Tu pedido está siendo preparado!"
        } else if (order.status == "cancelado") {
          msg = "Tu pedido ha sido cancelado por el restaurante"
        }
        // show the notifications
        if (msg != "" && (!this.lastExecutedNotification || (Date.now()-this.lastExecutedNotification)>5000)) {
          Swal({
            title: '<strong>' + msg + '</strong>',
            type: 'info',
            html: 'Para ver mas detalles de tu pedido ve a ordenes' +
              '<br><br><div class="swalButtonContainer"><button id="btnSubNotiCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Salir' + '</button>' +
              '<button id="btnSubNotiOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Ver mis ordenes' + '</button><br></div>',
            showCancelButton: false,
            showConfirmButton: false,
          });
          let btn = document.getElementById("btnSubNotiOk");
          btn.addEventListener("click", (e: Event) => {
            Swal.close();
            this.nav.push(OrdersPage);
          });
          let btn2 = document.getElementById("btnSubNotiCancel");
          btn2.addEventListener("click", (e: Event) => Swal.close());
          this.lastExecutedNotification = Date.now();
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

declare var cordova: any;