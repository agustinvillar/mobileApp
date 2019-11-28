import { Component } from '@angular/core';
import { Platform, AlertController, ToastController, MenuController, Events, Toast, ModalController, Menu, Nav } from 'ionic-angular';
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
import { BehaviorSubject, Subscription } from "rxjs/Rx";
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
import { LogProvider } from '../providers/log/log';
import { IoslocationerrorPage } from '../pages/ioslocationerror/ioslocationerror';
import moment from 'moment';
import { GeneralProvider } from '../providers/API/general/general';

// end import pages

@Component({
  templateUrl: './app.html',
  queries: {
    nav: new ViewChild('content'),
    navCtrl: new ViewChild(Nav)
  }
})
export class MyApp {
  rootPage: any;
  user: any;
  showSplash = true;
  nav: any;
  navCtrl: any;
  notiSubcriber: any;
  isShowing: boolean;
  public connected: BehaviorSubject<boolean> = new BehaviorSubject(true);
  private connectionToast: Toast;
  private subscribedToNetworkStatus: boolean = false;
  firstLoad: boolean;
  firstLoadCheck:boolean;
  prevOrder: any;
  isLoggedIn: boolean;
  serverStatus: boolean;
  tableOpeningFamily: TableOpeningFamily;
  lastExecutedNotification:number;
  userSubscription: Subscription;
  currentTableSubscription: Subscription;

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
    public modalCtrl: ModalController,public diagnostic: Diagnostic,
    public logProvider: LogProvider, public generalProvider: GeneralProvider) {
    platform.ready().then(() => {
      this.nav.swipeBackEnabled = false;
      this.setSubscriptions();
      statusBar.styleDefault();
      let splash = modalCtrl.create(SplashPage);
      splash.present();
      // check for auth status
      this.isShowing = false;
      this.firstLoad = true;
      this.firstLoadCheck = true;
      afAuth.authState.subscribe(authData => {
        // if user logged in
        if (authData) {
          // set provider init data
          this.userProvider.initProviders(authData);
          this.userSubscription = this.userProvider.getCurrent().subscribe(user => {
            if (user) {
              // set current user
              this.settingsProvider.setTestingEnvironment(user.testingUser);
              this.events.publish("gotTestingQuestion");
              this.geolocation.getCurrentPosition().then((resp) => {
                user.lat = resp.coords.latitude;
                user.long = resp.coords.longitude;
              },err =>{
                this.logProvider.addError({
                  error:err,
                  userId:user.id,
                  page:"app components",
                  function:"constructor 159",
                  object:null,
                });
              });
              this.checkLocationPermission();
              this.checkDatabase();
              if(this.userProvider.getCurrentUser() && this.userProvider.getCurrentUser().currentSession != user.currentSession){
                console.log("doing the logout")
                this.logout();
              }
              this.userProvider.setCurrentUser(user);

              this.menuCtrl.swipeEnable(!user.morose);
                try {
                  this.msgService.initializeFirebase(user.id);
                } catch (error) {
                  generalProvider.getServerIncremental().then(time =>{
                    this.logProvider.addError({
                      error:error,
                      date: time,
                      userId:user.id,
                      page:"AppComponent",
                      function:"constructor L279",
                      object:null,
                    }).then(a =>{
                      this.generalProvider.logErrors().then(res =>{
                        if(res){
                          return true;
                        }
                        else{
                          return false;
                        }
                      });
                      this.generalProvider.sendErrorViaEmail().then(res =>{
                        if(res){
                          return true;
                        }
                        else{
                          return false;
                        }
                      });
                    });
                  });
                }
                if (this.userProvider.isMailVerified()) {
                  if(this.firstLoad){
                    this.userProvider.registerCurrentSession();
                    this.firstLoad = false;
                  }else{
                    if(user.morose || (user.bookingDebt && user.bookingDebt.length>0)){
                      // if(user.morose){
                      //   this.nav.setRoot(CloseTableCheckoutPage, {morose: user.debt});
                      // }else{
                      //   this.nav.setRoot(CloseTableCheckoutPage, {bookDebt: user.bookingDebt});
                      // }
                      this.user = user;
                      user.emailVerified = true;
                      // this.userProvider.update(user);
                      this.userProvider.setLoggedIn();
                      this.userProvider.setCurrentUser(user);
                      if(this.firstLoadCheck ){
                        this.checkTableOpeningFamily();
                        this.firstLoadCheck  = false;
                      }
                    }else{
                      this.user = user;
                      user.emailVerified = true;
                      // this.userProvider.update(user);
                      this.userProvider.setLoggedIn();
                      this.userProvider.setCurrentUser(user);
                      if(this.firstLoadCheck ){
                        this.checkTableOpeningFamily();
                        this.firstLoadCheck  = false;
                      }
                    }
                  }
                }
                else {
                  console.log("doing the logout")
                  Swal({
                    type: 'error',
                    title: 'Su usuario no ha sido verificado, por favor revise su mail.',
                    showConfirmButton: true,
                    confirmButtonColor: '#4abdac',
                    confirmButtonText: 'Ok',
                  });
                  console.log("doing the logout")
                  this.logout();
                }
              if (user.notificationsEnabled) {
                 this.subNoti();
              } else {
                this.unSubNoti();
              }
            } else {
              console.log("doing the logout")
              Swal({
                type: 'error',
                title: 'No existe el usuario.',
                showConfirmButton: true,
                confirmButtonColor: '#4abdac',
                confirmButtonText: 'Ok',
              });
              console.log("doing the logout")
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

  menuClosed(){
    this.events.publish('menu:closed', '');
  }
  menuOpened(){
    this.events.publish('menu:opened', '');
  }

  ionViewWillEnter() {
    this.menuCtrl.swipeEnable(true);
  }
  ionViewDidEnter(){
    let menu = this.menuCtrl.get('myMenu')
    menu.swipeEnable(true);
   }
  checkLocationPermission(){
    if(this.platform.is('android') || this.platform.is('ios')){
      let errorcallBack = (e) => console.log('error',e);
      let successCallBack = (isAuthorized) => { console.log('Autorizado ', isAuthorized);
      if(isAuthorized == false && this.platform.is('android')){
        if(this.user){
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
              Diagnostic.requestLocationAuthorization();
            Swal.close();
          });
          let btn2 = document.getElementById("btnGiveOptionsCancel");
          btn2.addEventListener("click", (e:Event) => {
            if(this.user){
              this.nav.setRoot(LocationerrorPage);
            }
            Swal.close();
          });
        }
        if(!this.user){
          this.nav.setRoot(LoginPage);
        }
      }
      if(isAuthorized){
        Swal.close();
      }
      if(isAuthorized == false && this.platform.is('ios')){
        if(this.user){
          Swal({
            type: 'info',
            title: 'Activar Localizacion',
            html: 'Para poder usar la aplicación debe de dar permisos de ubicación, actívelos en opciones de la aplicación. Esto es necesario para reservar y abrir mesas en restaurantes, saber la distancia a los mismos, etc.'+
            '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnRed roundedButton">' + 'Ok' + '</button>',
            showCancelButton: false,
            showConfirmButton: false,
            allowOutsideClick: false,
          });
          let btn = document.getElementById("btnGiveOptionsOk");
          btn.addEventListener("click", (e:Event) => {
            if(this.user){
              this.nav.setRoot(IoslocationerrorPage);
            }
            Swal.close();
          });
        }
        if(!this.user){
          this.nav.setRoot(LoginPage);
        }
      }
      if(isAuthorized){
        Swal.close();
      } 
    }
        Diagnostic.isLocationAvailable().then(successCallBack).catch(errorcallBack);
        this.generalProvider.getServerIncremental().then(time =>{
          this.logProvider.addError({
            error:errorcallBack,
            date: time,
            userId:this.user.id,
            page:"AppComponent",
            function:"constructor L279",
            object:null,
          });
        });
        this.platform.resume.subscribe(()=>{
          let errorcallBack = (e) => console.log('error',e);
          let successCallBack = (isAuthorized) => { console.log('Autorizado ', isAuthorized);
          if(isAuthorized == false && this.platform.is('android')){
            if(this.user){
              Swal({
                type: 'info',
                title: 'Activar Localizacion',
                html: 'Para poder usar la aplicación debe de dar permisos de ubicación, actívelos en opciones de la aplicación. Esto es necesario para reservar y abrir mesas en restaurantes, saber la distancia a los mismos, etc. Si se encuentra en iOS debe hacerlo manualmente desde configuracion!'+
                '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnRed roundedButton">' + 'Activar Ubicación' + '</button>' +
                '<button id="btnGiveOptionsCancel" type="button" role="button" class="customSwalBtnGreen roundedButton">' + 'Cancel' + '</button><br></div>',
                showCancelButton: false,
                showConfirmButton: false,
                allowOutsideClick: false,
              });
              let btn = document.getElementById("btnGiveOptionsOk");
              btn.addEventListener("click", (e:Event) => {
                  Diagnostic.requestLocationAuthorization();
              });
              let btn2 = document.getElementById("btnGiveOptionsCancel");
              btn2.addEventListener("click", (e:Event) => {
                if(this.user){
                  this.nav.setRoot(LocationerrorPage);
                }
                Swal.close();
              });
            }
            if(!this.user){
              this.nav.setRoot(LoginPage);
            }
          }
          if(isAuthorized){
            Swal.close();
          }
          if(isAuthorized == false && this.platform.is('ios')){
            if(this.user){
              Swal({
                type: 'info',
                title: 'Activar Localizacion',
                html: 'Para poder usar la aplicación debe de dar permisos de ubicación, actívelos en opciones de la aplicación. Esto es necesario para reservar y abrir mesas en restaurantes, saber la distancia a los mismos, etc.'+
                '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnRed roundedButton">' + 'Ok' + '</button>',
                showCancelButton: false,
                showConfirmButton: false,
                allowOutsideClick: false,
              });
              let btn = document.getElementById("btnGiveOptionsOk");
              btn.addEventListener("click", (e:Event) => {
                if(this.user){
                  this.nav.setRoot(IoslocationerrorPage);
                }
                Swal.close();
              });
            }
            if(!this.user){
              this.nav.setRoot(LoginPage);
            }
            }

          if(isAuthorized){
            Swal.close();
          }
         }
            Diagnostic.isLocationAvailable().then(successCallBack).catch(errorcallBack);
            this.generalProvider.getServerIncremental().then(time =>{
              this.logProvider.addError({
                error:errorcallBack,
                date: time,
                userId:this.user.id,
                page:"AppComponent",
                function:"constructor L279",
                object:null,
              });
            });
        });
    }
  }
  checkTableOpeningFamily() {
    if (this.user && this.user.currentFamilyOpened && this.user.currentFamilyOpened != "") {
      this.tableProvider.getTableFamilyFromId(this.user.currentFamilyOpened).take(1).subscribe(tf => {
        this.tableProvider.setCurrentTableOpeningFamily(tf);
        this.tableProvider.getThisUsersTableOpeningInFamily();
        this.tableProvider.setId(this.user.currentFamilyOpened);
        this.events.subscribe('FoundCurrentTableOpening', () => {
          this.setTableFamilyAndRedirect(tf);
        });
      });
    }else{
      this.nav.setRoot(LandingPage);
    }
      this.events.subscribe('FoundTableFamily', (tableFamily) => {
        this.user.currentFamilyOpened = tableFamily.id;
        this.userProvider.updateTableOpened(this.user);
        this.setTableFamilyAndRedirect(tableFamily);
      });
  }

  setTableFamilyAndRedirect(tableFamily) {
    if (tableFamily && tableFamily != null) {
      this.tableOpeningFamily = tableFamily;
      if (!this.tableOpeningFamily.closed) {
          let openedTable = this.tableProvider.getCurrentTableOpening();
          if (openedTable != undefined && openedTable != null) {
            this.currentTableSubscription = this.tableProvider.getTableFamilyFromId(this.tableProvider.getTfId()).subscribe(tf => {
              console.log("sub counter");
              if (tf.closed || openedTable.closed) {
                this.currentTableSubscription.unsubscribe();
                let subs= this.storeProvider.get(this.tableOpeningFamily.storeId).subscribe( st => {
                  subs.unsubscribe();
                  let store = st;
                  this.nav.push(CloseTablePage, { store: store, tableOpening: null, consumption: false })
                })
              }
            });
            this.nav.push(TableOpeningLandingPage, { tableOpening: openedTable, tableOpeningFamily: this.tableOpeningFamily });
          }
      }else{
        this.nav.setRoot(LandingPage);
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
        console.log("doing the logout")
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
        this.generalProvider.getServerIncremental().then(time =>{
          this.logProvider.addError({
            error:error,
            date: time,
            userId:this.user.id,
            page:"AppComponent",
            function:"initializeFirebaseIOS L585",
            object:null,
          }).then(a =>{
            this.generalProvider.logErrors().then(res =>{
              if(res){
                return true;
              }
              else{
                return false;
              }
            });
            this.generalProvider.sendErrorViaEmail().then(res =>{
              if(res){
                return true;
              }
              else{
                return false;
              }
            });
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
      this.nav.push(page.component);
    }else{
      this.checkTableOpeningFamily();
    }
  }

  viewAccount() {
    this.nav.push(SettingPage);
  }

  // logout
  logout() {
    console.log("doing the logout wiwiwiwiw")
    this.userProvider.logout().then(() => {
      this.events.unsubscribe('FoundTableFamily');
      this.user = null;
      this.firstLoad = true;
      this.firstLoadCheck = true;
      this.userSubscription.unsubscribe();
      this.unSubNoti();
    });
  }

  // subscribe for notifications
  subNoti() {
    // subscribe to notifications
    this.notiSubcriber = this.notificationUserProvider.getCurrent().subscribe(n => {
      let msg = "";
      let order = n.order;
      if (order != undefined && !this.firstLoad && !(this.prevOrder.createdAt == order.createdAt && this.prevOrder.status == order.status)) {
        if (order.status == "pronto") {
          msg = "¡Tu pedido está pronto!!"
        } else if (order.status == "aceptado") {
          msg = "¡Tu pedido ha sido aceptado!"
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