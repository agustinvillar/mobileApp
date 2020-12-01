import { Component } from '@angular/core';
import { Platform, ToastController, MenuController, Events, ModalController, Nav, NavController } from 'ionic-angular';
import { FcmProvider } from '../providers/fcm/fcm';
import { MobileAccessibility } from '@ionic-native/mobile-accessibility';
import { ViewChild } from '@angular/core';
import { StatusBar } from '@ionic-native/status-bar';
import { Firebase } from '@ionic-native/firebase';
import Swal from 'sweetalert2'
declare let HMSFusedLocation: any;
declare let HMSLocationKit: any;
declare let HMSPush: any;
import { NativeGeocoder, NativeGeocoderReverseResult, NativeGeocoderForwardResult, NativeGeocoderOptions } from '@ionic-native/native-geocoder';

// import provider
import { UserProvider } from "../providers/user/user";
import { BehaviorSubject, Subscription } from "rxjs";
import { MessagingProvider } from "../providers/messagingProvider";

// import pages
import { HomeSelectorPage } from '../pages/homeSelector/homeSelector';
import { SelectBookingPage } from '../pages/selectBooking/selectBooking';
import { OfferPage } from '../pages/offer/offer';
import { HelpPage } from '../pages/help/help';
import { SettingPage } from '../pages/setting/setting';
import { LoginPage } from '../pages/login/login';
import { OrdersPage } from '../pages/orders/orders';
import { Push, PushObject, PushOptions } from '@ionic-native/push';
import { SettingsProvider } from '../providers/settings/settings';

import { AngularFireAuth } from 'angularfire2/auth';
import { TableProvider } from '../providers/table/table';
import { StoreProvider } from '../providers/store/store';
import { TableOpeningLandingPage } from '../pages/tableOpeningLanding/tableOpeningLanding';
import { CloseTableCheckoutPage } from '../pages/closeTableCheckout/closeTableCheckout';
import { CloseTablePage } from '../pages/closeTable/closeTable';
import { SplashPage } from '../pages/splash/splash';
import { LocationerrorPage } from '../pages/locationerror/locationerror';
import { Diagnostic, Keyboard, LocationAccuracy} from 'ionic-native';
import { Device } from '@ionic-native/device'
import { Market } from '@ionic-native/market';
import { LogProvider } from '../providers/log/log';
import { IoslocationerrorPage } from '../pages/ioslocationerror/ioslocationerror';
import { GeneralProvider } from '../providers/API/general/general';
import { ErrorLog } from '../models/ErrorLog';
import { SwalProvider } from '../providers/swal/swal';
import { SRIntegrationProvider } from '../providers/SRIntegration/SRIntegration';
import { CartProvider } from '../providers/cart/cart';
import { LoadingProvider } from '../providers/loading/loading';
import { PushnotificationProvider } from '../providers/pushnotification/pushnotification';
import { DENIED_ONCE, DENIED_ALWAYS, DENIED, NOT_DETERMINED, RETRY_ACCOUNT_VERIFICATION } from '../providers/constants';
import { OrderProvider } from '../providers/order/order';
import { CommonCodeProvider } from '../providers/commonCode/commonCode';
import { CategoryProvider } from '../providers/category/category';
import moment from 'moment';
import { IntervalsProvider } from '../providers/intervals/intervals';
import { BookingProvider } from '../providers/booking/booking';
import { NetworkProvider } from '../providers/network/network';
import { ERROR_CHECK_NETWORK, ERROR_APP_UNAVAILABLE } from '../providers/errors';
import { NewCategoryProvider } from '../providers/newCategory/newCategory';
import { LandingPage } from '../pages/landing/landing';
import { LoginWithMailPage } from '../pages/loginWithMail/loginWithMail';
import { RegisterPage } from '../pages/register/register';
import { NewsmodalPage } from '../pages/newsmodal/newsmodal';
import { NewsProvider } from '../providers/news/news';
import { PageDebtCheckoutPage } from '../pages/pageDebtCheckout/pageDebtCheckout';
import 'rxjs/add/operator/map';
import { take } from 'rxjs/operators';
import { FirebaseAnalytics } from '@ionic-native/firebase-analytics';
import { AnalyticsProvider } from '../providers/analytics/analytics';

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
  nav: NavController;
  navCtrl: any;
  notiSubcriber: any;
  authLoc: any;
  databaseStatus: any;
  enteredSwal: boolean = false;
  isShowing: boolean;
  public connected: BehaviorSubject<boolean> = new BehaviorSubject(true);
  private subscribedToNetworkStatus: boolean = false;
  firstLoad: boolean;
  firstLoadCheck: boolean;
  prevOrder: any;
  isLoggedIn: boolean;
  serverStatus: boolean;
  netUnavailable: any;
  lastExecutedNotification: number;
  userSubscription: Subscription;
  currentTableSubscription: Subscription;
  checkMorose: boolean = false;
  pageBeforeConnectionLost: any;
  subscription: Subscription;
  bookingSubscription: Subscription;
  storeSubscription: Subscription;
  isOAuthLogin: boolean = false;
  isSubscribed: boolean = false;

  public pages = [
    {
      title: 'Inicio',
      icon: 'home_icon.svg',
      count: 0,
      component: HomeSelectorPage,
      role: 'title',
      noAuth: true
    },
    {
      title: 'Perfil y ajustes',
      icon: 'profile_icon.svg',
      count: 0,
      component: SettingPage,
      role: 'end-group'
    },
    {
      title: 'Mis Reservas',
      icon: 'bookings_icon.svg',
      count: 0,
      component: SelectBookingPage
    },
    {
      title: 'Historial de órdenes',
      icon: 'history_icon.svg',
      count: 0,
      component: OrdersPage,
      role: 'end-group'
    },
    {
      title: 'Mis Cupones',
      icon: 'coupons_icon.svg',
      count: 0,
      component: OfferPage
    },
    {
      title: 'Preguntas frecuentes',
      icon: 'info_icon.svg',
      count: 0,
      component: HelpPage,
      noAuth: true
    },
    {
      title: 'Contáctanos',
      icon: 'contact_us_icon.svg',
      count: 0,
      role: 'end-group',
      noAuth: true
    }
  ];

  readonly locationDeniedStatus = [ DENIED, DENIED_ONCE, DENIED_ALWAYS ];


  constructor(
    public platform: Platform, statusBar: StatusBar, public afAuth: AngularFireAuth, public userProvider: UserProvider,
    public push: Push, public firebase: Firebase, public toastCtrl: ToastController,
    public msgService: MessagingProvider, private menuCtrl: MenuController, public events: Events, public fcm: FcmProvider,
    public settingsProvider: SettingsProvider, private tableProvider: TableProvider, private swalProvider: SwalProvider,
    public storeProvider: StoreProvider, public generalProvider: GeneralProvider, public newsProvider: NewsProvider,
    public modalCtrl: ModalController, public logProvider: LogProvider, public cartProvider: CartProvider,
    public loadingProvider: LoadingProvider, private orderProvider: OrderProvider, public commonCodeProvider: CommonCodeProvider,
    public categoryProvider: CategoryProvider, private mobileAccessibility: MobileAccessibility,
    public intervalProvider: IntervalsProvider, public bookingProvider: BookingProvider, public networkProvider: NetworkProvider,
    public newCategoryProvider: NewCategoryProvider, public market: Market, public srIntegrationProvider: SRIntegrationProvider,
    public firebaseAnalytics: FirebaseAnalytics, private analyticsProvider: AnalyticsProvider,
    private device: Device,
    public nativeGeocoder: NativeGeocoder
  ) {
    platform.ready().then(() => {
      HMSLocationKit.init();
      HMSFusedLocation.init();
      this.firebaseAnalytics.logEvent('mn_app_loaded', {loaded: true});
      if (mobileAccessibility) {
        mobileAccessibility.usePreferredTextZoom(false);
      }
      this.platform.registerBackButtonAction(() => {
        if (this.nav.canGoBack()) {
          this.nav.pop();
        }
      })
      this.checkVersionCompatibility();
      networkProvider.initializeNetwork();
      this.checkLocationEventSub();
      this.checkLocationPermission();
      this.startLocationInterval();
      settingsProvider.serverStatus();
      Keyboard.disableScroll(false);
      this.nav.swipeBackEnabled = false;
      this.setSubscriptions();
      statusBar.styleDefault();
      let splash = modalCtrl.create(SplashPage);
      splash.present();
      // check for auth status
      this.isShowing = false;
      this.firstLoad = true;
      this.firstLoadCheck = true;

      this.intervalProvider.init();
      this.events.subscribe('network:offline', () => {
        this.hideLoader();
        this.netUnavailable = swalProvider.showBlockingSwal({
          content: ERROR_CHECK_NETWORK, 
          type: 'warning'
        });
      });
      this.events.subscribe('network:online', () => {
        if (this.netUnavailable) {
          if (this.nav.canGoBack()) {
            platform.registerBackButtonAction(() => {
              if (this.nav.canGoBack()) {
                this.nav.pop();
              }
            })
          }
          Swal.clickCancel();
        }
      });
      this.events.subscribe('status', (stat) => {
        if (!stat) {
          this.hideLoader();
          this.databaseStatus = swalProvider.show(ERROR_APP_UNAVAILABLE, { title: 'Menoo no disponible' })
        }
        else {
          if (this.databaseStatus) {
            if (this.nav.canGoBack()) {
              platform.registerBackButtonAction(() => {
                if (this.nav.canGoBack()) {
                  this.nav.pop();
                }
              })
            }
            Swal.clickCancel();
          }
        }
      })
      afAuth.authState.subscribe(authData => {
        this.tryToAuthenticate(authData);
      });
    });

    events.subscribe('photo:Updated', (userphoto) => {
      this.user = userphoto
    });
    this.events.subscribe('user:logout', () => {
      this.logout();
    });

    this.events.subscribe('user:oAuthLogin', inLoginProcess => {
      if (inLoginProcess) { return this.isOAuthLogin = true; }
      
      afAuth.authState.pipe(take(1)).subscribe(authData => {
        this.isOAuthLogin = false;
        this.tryToAuthenticate(authData);
      });
    });
  }

  tryToAuthenticate(authData) {
    if (!this.isOAuthLogin) { 
      if (authData) {
        this.generalProvider.getJsonWebToken().then(res => {
          this.mainFlow(authData);
        }, err => {
          this.logout();
        });
      } else {
        // no auth
        this.user = null;
        this.events.publish("gotTestingQuestion");   
        this.initGuestProviders();
        this.loadingProvider.dismiss();  
        this.nav.setRoot(LoginPage);
      }
      this.settingsProvider.serverStatus();
    }
  }

  mainFlow(authData) {
    // set provider init data
    this.userProvider.initProviders(authData);
    this.userSubscription = this.userProvider.getCurrent().subscribe(user => {
      if (user) {
        this.getCurrentCity();
        if (this.userProvider.isMailVerified()) {
          // set current user
          this.events.publish("gotTestingQuestion");
          // this.checkDatabase();
          let currentUser = this.userProvider.getCurrentUser();
          if (currentUser && currentUser.currentSession != user.currentSession) {
            this.logout().then(res => {
              this.swalProvider.showInfo(
                'Se ha iniciado sesión desde otro dispositivo. Si no ha sido usted, cambie su contraseña.',
                'warning'
              );
            })
          } else {            
            this.userProvider.setCurrentUser(user);
            if (this.firstLoadCheck) {
              this.subscription = this.storeProvider.storesSubject.subscribe(res => {
                if (res && res.length > 0) {
                  if (this.subscription) this.subscription.unsubscribe();
                  this.userProvider.updateUserPositionWithUser(user).then(usu => {
                    let user = this.userProvider.getCurrentUser();
                    this.storeProvider.calculateDistance(user.lat, user.long);
                  });
                }
              });
            }
            this.menuCtrl.swipeEnable(!user.morose);
            try {
              this.msgService.initializeFirebase(user.id);
            } catch (e) {
            }
            if (this.firstLoad) {
              this.loadingProvider.present();
              this.categoryProvider.init();              
              this.userProvider.registerCurrentSession();
              this.firstLoad = false;
              this.bookingSubscription = this.bookingProvider.bookingsSubject.subscribe(res => {
                this.storeSubscription = this.storeProvider.storesSubject.subscribe(sto => {
                  if (res && res.length > 0 && sto && sto.length > 0) {
                    this.userProvider.bookingChecks(true);
                    this.storeSubscription.unsubscribe();
                    this.bookingSubscription.unsubscribe();
                    this.events.subscribe('IntervalOneMinute', () => {
                      this.userProvider.bookingChecks(true);
                    });
                  }
                })
              });
            } else {
              if (user.morose || (user.bookingDebt && user.bookingDebt.length > 0)) {
                if (!this.checkMorose) {
                  this.checkMorose = true;
                  if (user.morose) {
                    this.nav.setRoot(PageDebtCheckoutPage, { morose: user.debt });
                  } else {
                    this.nav.setRoot(PageDebtCheckoutPage, { bookDebt: user.bookingDebt });
                  }
                  this.user = user;
                  user.emailVerified = true;
                  // this.userProvider.update(user);
                  this.userProvider.verifyEmailDotNet();
                  this.userProvider.setLoggedIn();
                }
                this.loadingProvider.dismiss();
              } else {
                this.user = user;
                HMSPush.enableAutoInit(
                  (message)=>console.log('Success', message), // Success callback
                  (message)=>console.log('Error', message), // Error callback
                );
                HMSPush.isAutoInitEnabled(
                  (message)=>console.log('Success', message), // Success callback, message will be  string of 'true' or 'false'
                  (message)=>console.log('Error', message), // Error callback
              );
                this.checkNewNews(authData.uid);
                if(!this.isSubscribed){
                  this.checkNewNews(authData.uid);
                }
                user.emailVerified = true;
                // this.userProvider.update(user);
                this.userProvider.verifyEmailDotNet();
                this.userProvider.setLoggedIn();
                if (this.firstLoadCheck || this.checkMorose) {
                  this.checkTableOpeningFamily();
                }
                this.checkMorose = false;
              }
              this.firstLoadCheck = false;
              console.log('authid', authData.uid);
              this.fcm.getToken().then(token=>{
                console.log('tokenPromise', token);
                this.fcm.saveTokenToFirestore(token, authData.uid);
              });
            }
          }

        } else {
          this.generalProvider.getServerTime().then(time => {
            let now = moment(time, 'YYYY-MM-DD HH:mm');
            if (now.diff(user.lastVerificationMailSended, 'minutes') > RETRY_ACCOUNT_VERIFICATION) {

              this.swalProvider.showConfirm(
                'Reenviar mail',
                'btnResendMail',
                'Volver',
                'btnCancel',
                'Usuario sin verificar',
                '¿Desea volver a verificar?',
                'warning'
              );
              let btnResend = document.getElementById("btnResendMail");
              btnResend.addEventListener("click", (e: Event) => {
                Swal.clickCancel();
                authData.sendEmailVerification();
                Swal({
                  title: 'Mail reenviado. Revisa tu dirección de correo para verificar tu cuenta!',
                  type: 'success',
                  timer: 2000,
                  showCloseButton: false,
                  showCancelButton: false,
                  showConfirmButton: false,
                });
              });
              let btnCancel = document.getElementById("btnCancel");
              btnCancel.addEventListener("click", (e: Event) => {
                Swal.clickCancel();
              });
              this.userProvider.getUserById(authData.uid).subscribe(user => {
                this.generalProvider.getServerTime().then(time => {
                  user.id = authData.uid;
                  user.lastVerificationMailSended = moment(time, 'YYYY-MM-DD HH:mm').toString();
                  this.userProvider.updateFromId(user);
                })
              });
            } else {
              this.swalProvider.showInfo('Su usuario no ha sido verificado, por favor revise su mail.', 'error');
            }
          });
          this.logout();
        }

      } else {
        if (this.subscription) this.subscription.unsubscribe();
        this.swalProvider.showInfo('Ha ocurrido un error al cargar el usuario, intente nuevamente', 'error');
        this.logout();
        this.nav.setRoot(LoginPage);
      }
    });
  }

  async getCurrentCity() {
    try {
      await this.userProvider.updateUserPosition();
      const { lat, long } = this.userProvider.getCurrentUser();
      const result: NativeGeocoderReverseResult[] = await this.nativeGeocoder.reverseGeocode(lat, long);
      this.userProvider.updateCurrentCity(lat, long, result[0].locality)
    } catch (error) {
      console.log(error);
    }
  }

  checkVersionCompatibility() {
    this.settingsProvider.getConstantsOnce().then(res => {
      let result = this.settingsProvider.getCurrentMinVersion();
      if (!result) {
        if (this.platform.is('android')) {
          if(this.device.manufacturer == 'HUAWEI'){
            this.swalProvider.showMinVersion('Su versión actual no coincide con la última versión disponibl, por favor actualice la aplicación para continuar.', 'actualizar', 'info');
            let btn = document.getElementById('btnGiveOptionsAccept');
            btn.addEventListener('click', (e: Event) => {
              this.market.open('com.ionicframework.morfiCustomer0ce86dae');
            })
          }
          else{
            this.swalProvider.showMinVersion('Su versión actual no coincide con la última versión disponibl, por favor actualice la aplicación para continuar.', 'actualizar', 'info');
            let btn = document.getElementById('btnGiveOptionsAccept');
            btn.addEventListener('click', (e: Event) => {
              this.market.open('com.menoouy.menoouy');
            })
          }
        }
        else if (this.platform.is('ios')) {
          this.swalProvider.showMinVersion('Su versión actual no coincide con la última versión disponible, por favor actualice la aplicación para continuar.', 'actualizar', 'info');
          let btn = document.getElementById('btnGiveOptionsAccept');
          btn.addEventListener('click', (e: Event) => {
            this.market.open('1483860480');
          })
        }
      }
    })
  }


  checkNewNews(userId){
    this.newsProvider.getNewsByUser(userId).subscribe(n=>{
      this.isSubscribed = true;
      if(n && n.length > 0){
        this.showNewsModal(n);
      }
    })
  }
  
  showNewsModal(news){
    let now = this.generalProvider.getCalculatedTime().format('YYYY-MM-DD');
    news.forEach(n=>{
    if(moment(now, 'YYYY-MM-DD').isBetween(moment(n.dateFrom, 'YYYY-MM-DD'), moment(n.dateTo, 'YYYY-MM-DD'),null,'[]')){
      let newsModal = this.modalCtrl.create(NewsmodalPage, {news: n}, {cssClass: 'newsModal'});
        this.newsProvider.updateSended(n);
      newsModal.present();
    }
  })
  }


  menuClosed() {
    this.events.publish('menu:closed', '');
  }
  menuOpened() {
    this.events.publish('menu:opened', '');
  }

  ionViewWillEnter() {
    this.menuCtrl.swipeEnable(true);
  }
  ionViewDidEnter() {
    let menu = this.menuCtrl.get('myMenu')
    menu.swipeEnable(true);
    this.platform.ready().then(() => {
      Keyboard.disableScroll(false);
    });
  }
  ionViewWillLeave() {
    this.platform.ready().then(() => {
      Keyboard.disableScroll(false);
    });
  }
  startLocationInterval() {
    var locationInterval1 = setInterval(() => {
      if (this.enteredSwal) {
        clearInterval(locationInterval1);
      }
      else {
        this.checkLocationPermission();
      }
    }, 5000);
  }
  startSecondInterval() {
    var locationInterval2 = setInterval(() => {
      if (this.enteredSwal) {
        clearInterval(locationInterval2);
      }
      else {
        this.checkLocationPermission();
      }
    }, 5000)
  }


  activateLocationSwalAndroid() {
    this.enteredSwal = true;
    this.swalProvider.showActivateLocation();
    let btn = document.getElementById("btnGiveOptionsOk");
    btn.addEventListener("click", () => {
      Diagnostic.getLocationAuthorizationStatus().then(success => {
        if (success == DENIED_ALWAYS) {
          this.nav.setRoot(LocationerrorPage);
          this.commonCodeProvider.setTimeOut(function() { Swal.clickCancel(); }, 300);
        }
        else {
          Diagnostic.requestLocationAuthorization().then(() => {
            this.enteredSwal = false;
            this.startSecondInterval();
          }, err => {
            this.nav.setRoot(LocationerrorPage);
          });
          this.commonCodeProvider.setTimeOut(function() { Swal.clickCancel(); }, 300);
        }
      })
    });
    let btn2 = document.getElementById("btnGiveOptionsCancel");
    btn2.addEventListener("click", () => {
      this.nav.setRoot(LocationerrorPage);
      this.commonCodeProvider.setTimeOut(function() { Swal.clickCancel(); }, 300);
    });
  }
  activateLocationSwalIos(navPop = false) {
    this.enteredSwal = true;
    this.swalProvider.showActivateLocation();
    let btn = document.getElementById("btnGiveOptionsOk");
    btn.addEventListener("click", () => {
      this.nav.setRoot(IoslocationerrorPage);
      this.commonCodeProvider.setTimeOut(function() { Swal.clickCancel(); }, 300);
    });
    let btn2 = document.getElementById("btnGiveOptionsCancel");
    btn2.addEventListener("click", () => { 
      this.commonCodeProvider.setTimeOut(() => { 
        if (navPop) { this.nav.pop() };
        Swal.clickCancel(); 
      }, 300); 
    });
  }
  activateGPS() {
    this.enteredSwal = true;
    this.swalProvider.showActivateGPS();
    let btn = document.getElementById('btnGiveOptionsOk');
    btn.addEventListener('click', () => {
      LocationAccuracy.canRequest().then((canRequest: boolean) => {
        if (canRequest) {
          LocationAccuracy.request(LocationAccuracy.REQUEST_PRIORITY_HIGH_ACCURACY).then(() => {
            this.enteredSwal = false;
            this.activateLocationCheck();
          }, err => {
            this.nav.setRoot(LocationerrorPage);
          })
        }
        else {
          this.nav.setRoot(LocationerrorPage);
        }
      });
      this.commonCodeProvider.setTimeOut(function() { Swal.clickCancel(); }, 300);
    });
  }

  checkLocationEventSub() {
    this.events.subscribe('checkLocationEvent', () => this.checkLocationPermission());
  }

  hideLoader() {
    this.loadingProvider.dismiss();
  }

  goToLiveService() {
    this.commonCodeProvider.goToLiveService();
  }

  checkLocationPermission() {
    if (this.platform.is('cordova') && (this.platform.is('android') || this.platform.is('ios'))) {
      this.activateLocationCheck();
      this.platform.resume.subscribe(() => {
        Diagnostic.getLocationAuthorizationStatus().then(status => {
          this.requestAuthorization(status)
        })
      });
    }
  }

  async activateLocationCheck() {
    try {
      const success = await Diagnostic.isLocationEnabled();
      if (!success) { this.activateGPS(); }
      
      const auth = await Diagnostic.isLocationAuthorized();
      if (!auth) {
        if (this.platform.is('ios')) {
          const locationAuthStatus = await Diagnostic.getLocationAuthorizationStatus();
          if (locationAuthStatus.toUpperCase() !== NOT_DETERMINED) {
            return this.activateLocationSwalIos();
          }
        } 
        const status = await Diagnostic.requestLocationAuthorization();
        if (this.locationDeniedStatus.includes(status)) {
          this.requestAuthorization(status);
        }
      }
    } catch(e) {
      this.nav.setRoot(LocationerrorPage);      
    }
  }

  requestAuthorization(status) {
    if (this.user) {
      if (this.locationDeniedStatus.includes(status)) {
        if (this.platform.is('android')) {
          this.activateLocationSwalAndroid();
        } else if (this.platform.is('ios')) {
          this.activateLocationSwalIos();
        }
      }
    } else {
      this.nav.setRoot(LoginPage);
    }
  }

  checkTableOpeningFamily() {
    this.tableProvider.tableOpeningFamilySubject.subscribe(res => {
      if (res) {
        let tableFamily = res;
        let openedTable = this.tableProvider.getTableOpeningFromFamily();
        this.storeProvider.getStoreById(tableFamily.storeId).then(st => {
          let store = st;
          if (tableFamily && openedTable) {
            if (tableFamily.pending && !openedTable.paymentId) {
              this.tableProvider.stopSubscriptionToTableFamily();
              this.nav.setRoot(HomeSelectorPage);
              this.loadingProvider.dismiss();
              return;
            } else if (openedTable.payingForAll && !openedTable.closed && (!this.navCtrl.getActive() || this.navCtrl.getActive().component !== CloseTableCheckoutPage)) {
              this.loadingProvider.present();
              this.nav.insertPages(0, [{page:TableOpeningLandingPage, params: { storeId: tableFamily.storeId }}, { page: CloseTableCheckoutPage, params: { store: store } } ]);
            } else if (openedTable.paidByOther && !openedTable.closed) {
              this.loadingProvider.present();
              this.nav.setRoot(TableOpeningLandingPage, { storeId: tableFamily.storeId });
            } else if (openedTable.cashPaymentConfirmed || tableFamily.closed || openedTable.closed) {
              if (!this.navCtrl.getActive() || this.navCtrl.getActive().component !== CloseTablePage) {
                let consumption = openedTable.cashPaymentConfirmed ? true : false;
                this.loadingProvider.dismiss();
                this.nav.setRoot(CloseTablePage, { store: store, tableOpening: openedTable, consumption: consumption })
                this.loadingProvider.dismiss();
              }
            } else if (this.tableProvider.getFirstTimeHeard()) {
              if (openedTable.confirmationCash && !openedTable.cashPaymentConfirmed && (!this.navCtrl.getActive() || this.navCtrl.getActive().component !== CloseTableCheckoutPage)) {
                this.nav.setRoot(CloseTableCheckoutPage, { store: store })
                this.loadingProvider.dismiss();
              } else {
                if(openedTable.isPayingFlow){
                  this.tableProvider.transactionIsOnPayPage(openedTable, false);
                }
                this.nav.setRoot(TableOpeningLandingPage, { storeId: tableFamily.storeId });
              }
            }
            this.tableProvider.setFirsTimeHeard(false);
          }
        }, err=>{
          this.swalProvider.showInfo(err,'error');
        });
      }
    });
    if (this.user && this.user.currentFamilyOpened && this.user.currentFamilyOpened != "") {
      this.tableProvider.InitializeSubscriptionToTableOpeningFamily(this.user.currentFamilyOpened);
    } else {
      this.tableProvider.stopSubscriptionToTableFamily();
      this.redirectAfterLogin();  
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
    }
  }

  databaseError() {
    this.swalProvider.showInfo('Error al conectarse con la base de datos. Intente más tarde.', 'error');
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
    this.firebase.hasPermission().then(permission => {
      if (!permission.isEnabled) {
        this.firebase.grantPermission()
          .then(() => {
            this.firebase.getToken().then(token => { });
            this.firebase.onTokenRefresh().subscribe(token => { })
            this.subscribeToPushNotifications();
          })
          .catch(e => {
            const error: ErrorLog = {
              error: JSON.stringify(e),
              userId: this.user.email,
              page: "App Component",
              function: "initializeFirebaseIOS",
              module: "mobileApp"
            }
            this.logProvider.addError(error)
            this.logProvider.logErrors(error);
            this.logProvider.sendErrorViaEmail(error);
          });
      }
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
        this.swalProvider.showInfo(notification.message, 'info');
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
    let cart = this.cartProvider.get();
    if (cart && cart.total > 0) {
      this.swalProvider.showClearCart();
      let btn = document.getElementById("btnTakeAwayConfirm");
      btn.addEventListener("click", () => {
        this.commonCodeProvider.setTimeOut(function() { Swal.clickCancel(); }, 300);
        this.cartProvider.emptyCart();
        this.proceedOpenPage(page);
      });
      let btn2 = document.getElementById("btnTakeAwayDismiss");
      btn2.addEventListener("click", () => {
        this.commonCodeProvider.setTimeOut(function() { Swal.clickCancel(); }, 300);
      });
    } else {
      this.proceedOpenPage(page);
    }
  }

  proceedOpenPage(page) {
    let pageTitle = page.title.replace(/\s/g, "");
    this.analyticsProvider.logButtonClicked('mn_menuOption_' + pageTitle, 'MENU');
    if (page.title === 'Contáctanos') {
      this.goToLiveService();
    } else {
      if (!(page.title == "Inicio" && this.tableProvider.getCurrentTableOpeningFamily())) {
        this.nav.push(page.component);
      } else {
        this.checkTableOpeningFamily();
      }
    }
  }

  viewAccount() {
    this.nav.push(SettingPage);
  }

  initGuestProviders() {
    this.categoryProvider.init();
    this.newCategoryProvider.init();
  }

  redirectAfterLogin() {
    let currentRootPage = this.nav.getByIndex(0);
    if (currentRootPage && currentRootPage.component !== LoginPage) {
      //redirect to previous page to login/register
      let redirectToLanding = true;
      const loginViews = [LoginPage, LoginWithMailPage, RegisterPage];
      this.nav.getViews().forEach(view => {
        if (loginViews.indexOf(view.component) !== -1) {
          this.nav.removeView(view);
        } else if (view.component != LandingPage) {
          redirectToLanding = false;
        }
      });
      if (redirectToLanding) { this.nav.setRoot(LandingPage); }
    } else {
      this.nav.setRoot(HomeSelectorPage);
    }
  }

  login() {
    this.nav.push(LoginPage);
  }

  // logout
  logout() {
    return this.userProvider.logout().then(() => {
      this.loadingProvider.dismiss();
      this.userProvider.setCurrentUser(null);
      this.user = null;
      this.firstLoad = true;
      this.firstLoadCheck = true;
      if (this.userSubscription) this.userSubscription.unsubscribe();
    });
  }
}
