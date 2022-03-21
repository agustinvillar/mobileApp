import { Component } from '@angular/core';
import {
    Platform,
    ToastController,
    MenuController,
    Events,
    ModalController,
    Nav,
    NavController,
} from 'ionic-angular';
import { FcmProvider } from '../providers/fcm/fcm';
import { MobileAccessibility } from '@ionic-native/mobile-accessibility';
import { ViewChild } from '@angular/core';
import { StatusBar } from '@ionic-native/status-bar';
import { Storage } from '@ionic/storage';
import {
    NativeGeocoder,
    NativeGeocoderReverseResult,
} from '@ionic-native/native-geocoder';
import Swal, { SweetAlertResult } from 'sweetalert2';

import { TableOpeningLandingPage } from '../pages/tableOpeningLanding/tableOpeningLanding';
import { CloseTableCheckoutPage } from '../pages/closeTableCheckout/closeTableCheckout';
import { PaymentResultPage } from '../pages/paymentResult/paymentResult';
import { TableOpening } from '../models/tableOpening';

// import provider
import { UserProvider } from '../providers/user/user';
import { Subscription } from 'rxjs';
import { MessagingProvider } from '../providers/messagingProvider';

// import pages
import { HomeSelectorPage } from '../pages/homeSelector/homeSelector';
import { SelectBookingPage } from '../pages/selectBooking/selectBooking';
import { OfferPage } from '../pages/offer/offer';
import { HelpPage } from '../pages/help/help';
import { SettingPage } from '../pages/setting/setting';
import { LoginPage } from '../pages/login/login';
import { OrdersPage } from '../pages/orders/orders';
//import { CreditPage } from '../pages/credit/credit';
import { Push, PushObject, PushOptions } from '@ionic-native/push';
import { SettingsProvider } from '../providers/settings/settings';

import { AngularFireAuth } from 'angularfire2/auth';
import { TableProvider } from '../providers/table/table';
import { StoreProvider } from '../providers/store/store';
import { SplashPage } from '../pages/splash/splash';
import { LocationerrorPage } from '../pages/locationerror/locationerror';
import { Diagnostic, Keyboard, LocationAccuracy } from 'ionic-native';
import { Market } from '@ionic-native/market';
import { LogProvider } from '../providers/log/log';
import { IoslocationerrorPage } from '../pages/ioslocationerror/ioslocationerror';
import { GeneralProvider } from '../providers/API/general/general';
import { ErrorLog } from '../models/ErrorLog';
import { SwalProvider } from '../providers/swal/swal';
import { SRIntegrationProvider } from '../providers/SRIntegration/SRIntegration';
import { CartProvider } from '../providers/cart/cart';
import { LoadingProvider } from '../providers/loading/loading';
import {
    DENIED_ONCE,
    DENIED_ALWAYS,
    DENIED,
    NOT_DETERMINED,
    RETRY_ACCOUNT_VERIFICATION,
    MOBILE_PAGE_TITLES,
    HTTP_RESPONSE_401,
    ID_MARKET_IOS,
    ID_MARKET_GOOGLE,
    CITY_DEFAULT,
    DEPARMENT_DEFAULT,
    NAVIGATION_TA,
    VIEW_TYPE
} from '../providers/constants';
import { CommonCodeProvider } from '../providers/commonCode/commonCode';
import { CategoryProvider } from '../providers/category/category';
import moment from 'moment';
import { IntervalsProvider } from '../providers/intervals/intervals';
import { BookingProvider } from '../providers/booking/booking';
import { NetworkProvider } from '../providers/network/network';
import {
    ERROR_CHECK_NETWORK,
    ERROR_APP_UNAVAILABLE,
    ERROR_NEW_VERSION_AVAILABLE,
    ERROR_TRY_AGAIN,
    ERROR_USER_NOT_VERIFIED,
    ERROR_DATABASE
} from '../providers/errors';
import { NewCategoryProvider } from '../providers/newCategory/newCategory';
import { LandingPage } from '../pages/landing/landing';
import { LoginWithMailPage } from '../pages/loginWithMail/loginWithMail';
import { RegisterPage } from '../pages/register/register';
import { NewsmodalPage } from '../pages/newsmodal/newsmodal';
import { NewsProvider } from '../providers/news/news';
import { PageDebtCheckoutPage } from '../pages/pageDebtCheckout/pageDebtCheckout';
import 'rxjs/add/operator/map';
import { take } from 'rxjs/operators';
import { AnalyticsProvider } from '../providers/analytics/analytics';
import { User } from '../models/user';
import { Device } from '@ionic-native/device';
import { ItemProvider } from '../providers/item/item';
import { PaymentProvider } from '../providers/payment/payment';
import { EMAIL_SUBMIT, NOT_AVAILABLE_MENOO, RESEND_EMAIL, UNVERIFIED_USER, WANT_TO_CHECK_USER } from '../providers/messages';
import { Locals, LogEvents } from '../providers/enums';
import { ErrorNetworkPage } from '../pages/error-network/error-network';
import { PromoStoresPage } from '../pages/promoStores/promoStores';
import { MyCardsPage } from '../pages/my-cards/my-cards';
import { StorageProvider } from '../providers/storage/storage';

// end import pages

@Component({
    templateUrl: './app.html',
    queries: {
        nav: new ViewChild('content'),
        navCtrl: new ViewChild(Nav),
    },
})
export class MyApp {
    rootPage: any;
    user: any;
    showingSplash = true;
    nav: NavController;
    navCtrl: any;
    databaseStatus: any;
    enteredSwal: boolean = false;
    private subscribedToNetworkStatus: boolean = false;
    firstLoad: boolean;
    firstLoadCheck: boolean;
    isLoggedIn: boolean;
    serverStatus: boolean;
    netUnavailable: SweetAlertResult;
    userSubscription: Subscription;
    checkMorose: boolean = false;
    subscription: Subscription;
    newsSubscription: Subscription;
    isOAuthLogin: boolean = false;
    cityRepeat: number = 1;
    public pages = [{
            title: MOBILE_PAGE_TITLES.HOME_SELECTOR_TITLE,
            icon: 'home_icon.svg',
            count: 0,
            component: HomeSelectorPage,
            role: 'title',
            noAuth: true,
        },
        {
            title: MOBILE_PAGE_TITLES.SETTING_TITLE,
            icon: 'profile_icon.svg',
            count: 0,
            component: SettingPage,
        },
        {
            title: MOBILE_PAGE_TITLES.MY_CREDIT_CARDS,
            icon: 'icon_tdc.svg',
            count: 0,
            component: MyCardsPage,
            role: 'end-group',
        },
        {
            title: MOBILE_PAGE_TITLES.SELECT_BOOKING_TITLE,
            icon: 'bookings_icon.svg',
            count: 0,
            component: SelectBookingPage,
        },
        {
            title: MOBILE_PAGE_TITLES.ORDERS_TITLE,
            icon: 'history_icon.svg',
            count: 0,
            component: OrdersPage,
            role: 'end-group',
        },
        {
            title: MOBILE_PAGE_TITLES.DISCOUNTS,
            icon: 'ico_descuento.svg',
            count: 0,
            component: PromoStoresPage,
        },
        {
            title: MOBILE_PAGE_TITLES.OFFER_TITLE,
            icon: 'coupons_icon.svg',
            count: 0,
            component: OfferPage,
        },
        {
            title: MOBILE_PAGE_TITLES.HELP_TITLE,
            icon: 'info_icon.svg',
            count: 0,
            component: HelpPage,
            noAuth: true,
        },
        {
            title: MOBILE_PAGE_TITLES.CONTACT_TITLE,
            icon: 'contact_us_icon.svg',
            count: 0,
            role: 'end-group',
            noAuth: true,
        },
    ];
    readonly locationDeniedStatus = [DENIED, DENIED_ONCE, DENIED_ALWAYS];
    constructor(
        public platform: Platform,
        private statusBar: StatusBar,
        public afAuth: AngularFireAuth,
        public userProvider: UserProvider,
        public push: Push,
        public toastCtrl: ToastController,
        public nativeGeocoder: NativeGeocoder,
        private menuCtrl: MenuController,
        public events: Events,
        public fcm: FcmProvider,
        public settingsProvider: SettingsProvider,
        private tableProvider: TableProvider,
        private swalProvider: SwalProvider,
        public storeProvider: StoreProvider,
        public generalProvider: GeneralProvider,
        public newsProvider: NewsProvider,
        public modalCtrl: ModalController,
        public logProvider: LogProvider,
        public cartProvider: CartProvider,
        public loadingProvider: LoadingProvider,
        public commonCodeProvider: CommonCodeProvider,
        public categoryProvider: CategoryProvider,
        private mobileAccessibility: MobileAccessibility,
        private analyticsProvider: AnalyticsProvider,
        public intervalProvider: IntervalsProvider,
        public msgProvider: MessagingProvider,
        public bookingProvider: BookingProvider,
        public networkProvider: NetworkProvider,
        public newCategoryProvider: NewCategoryProvider,
        public market: Market,
        public srIntegrationProvider: SRIntegrationProvider,
        public device: Device,
        public itemProvider: ItemProvider,
        public paymentProvider: PaymentProvider,
        public stProvider: StorageProvider,
        public storage: Storage
    ) {
        this.platform.ready().then(() => {
            this.msgProvider.initializeFirebase();
        });
        this.initApp();
    }
    async initApp() {
        await this.platform.ready();

        if (this.platform.is('cordova')) {

            this.analyticsProvider.logEvent(LogEvents.LOADED);
            this.stProvider.clearItem(Locals.CREDIT_CARDS_GEO);
            this.stProvider.clearItem(Locals.CREDIT_CARDS_MP);

            if (this.mobileAccessibility) {
                this.mobileAccessibility.usePreferredTextZoom(false);
            }
            this.platform.registerBackButtonAction(() => {
                if (this.nav.canGoBack()) {
                    this.nav.pop();
                }
            });
            this.checkVersionCompatibility();
            this.networkProvider.initializeNetwork();
            this.checkLocationEventSub();
            this.checkLocationPermission();
            this.startLocationInterval();
            this.settingsProvider.serverStatus();
            Keyboard.disableScroll(false);
            this.nav.swipeBackEnabled = false;
            this.setSubscriptions();
            this.statusBar.styleDefault();
        }
        // check for auth status
        this.firstLoad = true;
        this.firstLoadCheck = true;
        this.intervalProvider.init();
        this.events.subscribe('network:offline', async () => {
            this.hideLoader();
            await this.swalProvider.showBlockingSwal({
                content: ERROR_CHECK_NETWORK,
                type: 'warning',
            });
        });
        this.events.subscribe('network:online', () => {
            if (this.netUnavailable) {
                if (this.nav.canGoBack()) {
                    this.platform.registerBackButtonAction(() => {
                        if (this.nav.canGoBack()) {
                            this.nav.pop();
                        }
                    });
                }
                Swal.clickCancel();
            }
        });
        this.events.subscribe('status', (stat) => {
            if (!stat) {
                this.hideLoader();
                this.databaseStatus = this.swalProvider.show(ERROR_APP_UNAVAILABLE, {
                    title: NOT_AVAILABLE_MENOO,
                });
            } else {
                if (this.databaseStatus) {
                    if (this.nav.canGoBack()) {
                        this.platform.registerBackButtonAction(() => {
                            if (this.nav.canGoBack()) {
                                this.nav.pop();
                            }
                        });
                    }
                    Swal.clickCancel();
                }
            }
        });
        this.afAuth.authState.subscribe((authData) => {
            this.tryToAuthenticate(authData);
        });
        this.events.subscribe('photo:Updated', (userphoto) => {
            this.user = userphoto;
        });
        this.events.subscribe('user:logout', () => {
            const error: ErrorLog = {
                userId: this.user ? this.user.name : null,
                page: 'appComponents',
                function: 'mainFlow',
                module: 'mobileApp',
                type: 'MainFlow user:logout event',
            };
            this.logProvider.addError(error);
            this.logout();
        });
        this.events.subscribe('user:oAuthLogin', (inLoginProcess) => {
            if (inLoginProcess) {
                return (this.isOAuthLogin = true);
            }
            this.afAuth.authState.pipe(take(1)).subscribe((authData) => {
                this.isOAuthLogin = false;
                this.tryToAuthenticate(authData);
            });
        });
        this.modalCtrl.create(SplashPage).present({
            animate: false
        });
    }
    hideSplashAnimation() {
        if (this.showingSplash) {
            this.showingSplash = false;
            this.events.publish('appLoadFinished');
        }
    }
    async tryToAuthenticate(authData) {
        if (!this.isOAuthLogin) {
            if (authData) {
                try {
                    const error: ErrorLog = {
                        error: JSON.stringify(authData),
                        userId: authData.email || null,
                        page: 'appComponents',
                        function: 'tryToAuthenticate',
                        module: 'mobileApp',
                        type: 'loginWithGoogle AuthData',
                    };
                    this.logProvider.addError(error);
                    let token = await this.generalProvider.getJsonWebToken(
                        'tryToAuthenticate'
                    );
                    const error2: ErrorLog = {
                        error: JSON.stringify(token),
                        userId: authData.email || null,
                        page: 'appComponents',
                        function: 'tryToAuthenticate',
                        module: 'mobileApp',
                        type: 'loginWithGoogle Token',
                    };
                    this.logProvider.addError(error2);
                    this.mainFlow(authData);
                } catch (e) {
                    this.analyticsProvider.logEvent(LogEvents.ERROR_AUTHENTICATE);
                    const error: ErrorLog = {
                        error: JSON.stringify(e),
                        userId: authData && authData.email ? authData.email : null,
                        page: 'appComponents',
                        function: 'tryToAuthenticate',
                        module: 'mobileApp',
                        type: 'MainFlow tryToAuthenticate error',
                    };
                    this.logProvider.addError(error);
                    if (!authData) {
                        await this.logout();
                    }
                    this.hideSplashAnimation();
                }
            } else {
                // no auth
                this.user = null;
                this.initGuestProviders();
                this.loadingProvider.dismiss();
                this.nav.setRoot(LoginPage);
                if (await this.commonCodeProvider.isLocationAuthorized()) {
                    const userCityData = await this.userProvider.getGuestCityData();
                    await this.settingsProvider.getHomeLists({
                        city: userCityData.city,
                        department: userCityData.department,
                    });
                }
                this.hideSplashAnimation();
            }
            this.settingsProvider.serverStatus();
        }
    }
    mainFlow(authData) {
        // set provider init data
        this.userProvider.initProviders(authData);
        this.userSubscription = this.userProvider
            .getCurrent()
            .subscribe(async (user) => {
                if (!user) {
                    if (this.subscription) this.subscription.unsubscribe();
                    const error: ErrorLog = {
                        error: JSON.stringify(authData),
                        userId: authData && authData.email ? authData.email : null,
                        page: 'appComponents',
                        function: 'mainFlow',
                        module: 'mobileApp',
                        type: 'MainFlow authdata error',
                    };
                    this.logProvider.addError(error);
                    if (!authData) {
                        this.swalProvider.showInfo(ERROR_TRY_AGAIN, 'error');
                        this.logout();
                        return this.nav.setRoot(LoginPage);
                    } else {
                        return this.nav.setRoot(ErrorNetworkPage);
                    }
                }
                if (!this.userProvider.isMailVerified()) {
                    this.verifyUser(authData, user);
                } else {
                    this.fcm.getToken(authData.uid);
                    this.userProvider.setCurrentUser(user);
                    this.getCurrentCity(user);
                    if (this.platform.is('cordova')) {
                        this.userProvider.updateCurrentDevice(
                            this.device.manufacturer,
                            this.device.model
                        );
                    }
                    if (this.firstLoadCheck) {
                        this.subscription = this.storeProvider.storesSubject.subscribe(
                            async (res) => {
                                if (res && res.length > 0) {
                                    if (this.subscription) this.subscription.unsubscribe();
                                    await this.userProvider.updateUserPositionWithUser(user);
                                    const currentUser = this.userProvider.getCurrentUser();
                                    if (currentUser) {
                                        this.storeProvider.calculateDistance(
                                            currentUser.lat,
                                            currentUser.long
                                        );
                                    }
                                }
                            }
                        );
                    }
                    this.menuCtrl.swipeEnable(!user.morose);
                    if (this.firstLoad) {
                        try {
                            this.firstLoad = false;
                            this.categoryProvider.init();
                            this.userProvider.registerCurrentSession();
                            if (await this.commonCodeProvider.isLocationAuthorized()) {
                                if (!user.currentCity || !user.currentDepartment) {
                                    await this.setUserLocationData(user);
                                }
                                await this.settingsProvider.getHomeLists({
                                    city: user.menooUser ? CITY_DEFAULT : user.currentCity,
                                    department: user.menooUser ? DEPARMENT_DEFAULT : user.currentDepartment,
                                });
                            } else if (this.commonCodeProvider.isBrowser()) {
                                // for browser debugging
                                await this.settingsProvider.getHomeLists({
                                    city: user.menooUser ? CITY_DEFAULT : user.currentCity || CITY_DEFAULT,
                                    department: user.menooUser ? DEPARMENT_DEFAULT : user.currentDepartment || DEPARMENT_DEFAULT,
                                });
                            }
                            let bookingSubscription =
                                this.bookingProvider.bookingsSubject.subscribe((res) => {
                                    let storeSubscription =
                                        this.storeProvider.storesSubject.subscribe((sto) => {
                                            if (res && res.length > 0 && sto && sto.length > 0) {
                                                this.userProvider.bookingChecks(true);
                                                this.events.subscribe('IntervalOneMinute', () => {
                                                    this.userProvider.bookingChecks(true);
                                                });
                                                if (bookingSubscription)
                                                    bookingSubscription.unsubscribe();
                                                if (storeSubscription)
                                                    storeSubscription.unsubscribe();
                                            }
                                        });
                                });
                        } catch (e) {
                            this.analyticsProvider.logEvent(LogEvents.ERROR_FIRST_LOAD);
                            const error: ErrorLog = {
                                error: JSON.stringify(user),
                                page: 'app.component',
                                function: 'mainFlow',
                                module: 'mobileApp',
                                type: 'First Load Error',
                            };
                            this.logProvider.addError(error);
                        }
                        this.hideSplashAnimation();
                    } else {
                        if (!this.isMorose(user)) {
                            this.user = user;
                            this.checkNews(authData.uid);
                            user.emailVerified = true;
                            // this.userProvider.update(user);
                            this.userProvider.verifyEmailDotNet().catch((e) => {
                                if (e.status == HTTP_RESPONSE_401) {
                                    this.events.publish('user:logout');
                                };
                            });
                            this.userProvider.setLoggedIn();
                            if (this.firstLoadCheck || this.checkMorose) {
                                this.checkTableOpeningFamily();
                            }
                            this.checkMorose = false;
                        }
                        this.firstLoadCheck = false;
                    }
                }
            });
    }
    async verifyUser(authData, user: User) {
        const now = moment(this.generalProvider.serverTime, 'YYYY-MM-DD HH:mm');
        if (
            now.diff(user.lastVerificationMailSended, 'minutes') <=
            RETRY_ACCOUNT_VERIFICATION
        ) {
            this.swalProvider.showInfo(ERROR_USER_NOT_VERIFIED, 'error');
        } else {
            let sub = this.userProvider
                .getUserById(authData.uid)
                .subscribe(async (user) => {
                    sub.unsubscribe();
                    user.id = authData.uid;
                    user.lastVerificationMailSended = moment(
                        this.generalProvider.serverTime,
                        'YYYY-MM-DD HH:mm'
                    ).toString();
                    this.userProvider.updateFromId(user);
                });
            const swalRes = await this.swalProvider.showGeneric({
                title: UNVERIFIED_USER,
                lines: [WANT_TO_CHECK_USER],
                type: 'warning',
                options: {
                    showCancelButton: true,
                    confirmButtonText: RESEND_EMAIL,
                    cancelButtonText: 'volver',
                },
            });
            if (swalRes.value) {
                authData.sendEmailVerification();
                this.swalProvider.showInfo(EMAIL_SUBMIT, 'success', 2000, false);
            }
        }
        const error: ErrorLog = {
            error: JSON.stringify(authData),
            userId: authData && authData.email ? authData.email : null,
            page: 'appComponents',
            function: 'mainFlow',
            module: 'mobileApp',
            type: 'MainFlow verifyuser logout',
        };
        this.logProvider.addError(error);
        if (!authData) {
            this.logout();
        }
    }
    isMorose(user: User) {
        if (!user.morose && (!user.bookingDebt || user.bookingDebt.length == 0))
            return false;
        if (!this.checkMorose) {
            this.checkMorose = true;
            if (user.morose) {
                this.nav.setRoot(PageDebtCheckoutPage, {
                    morose: user.debt
                });
            } else {
                this.nav.setRoot(PageDebtCheckoutPage, {
                    bookDebt: user.bookingDebt
                });
            }
            this.user = user;
            user.emailVerified = true;
            // this.userProvider.update(user);
            this.userProvider.verifyEmailDotNet().catch((e) => {
                if (e.status == HTTP_RESPONSE_401) {
                    this.events.publish('user:logout');
                };
            });
            this.userProvider.setLoggedIn();
        }
        this.loadingProvider.dismiss();
        return true;
    }
    async getCurrentCity(user: User) {
        let time = 1000 * 60 * 5;
        if (this.cityRepeat == 1) {
            time = 100;
            this.cityRepeat++;
        }
        new Promise((resolve) => {
            setTimeout(async () => {
                try {
                    await this.setUserLocationData(user);
                    resolve(true)
                } catch (error) {
                    this.analyticsProvider.logEvent(LogEvents.ERROR_SET_LOCATION);
                }
            }, time);
        });
    }
    async setUserLocationData(user: User) {
        if (this.platform.is('cordova')) {
            await this.userProvider.updateUserPosition();
            const {
                lat,
                long
            } = this.userProvider.getCurrentUser();
            const result: NativeGeocoderReverseResult[] =
                await this.nativeGeocoder.reverseGeocode(lat, long);
            user.currentCity = result[0].locality;
            user.currentDepartment = result[0].administrativeArea;
            this.userProvider.updateCurrentCity(
                lat,
                long,
                user.currentCity,
                user.currentDepartment
            );
        }
    }
    async checkVersionCompatibility() {
        await this.settingsProvider.getConstantsOnce();
        if (this.settingsProvider.getCurrentMinVersion()) return;
        if (this.platform.is('android') || this.platform.is('ios')) {
            await this.swalProvider.showBlockingSwal({
                content: ERROR_NEW_VERSION_AVAILABLE,
                confirmButtonText: 'actualizar',
                type: 'warning',
            });
            this.platform.is('android') ?
                this.market.open(ID_MARKET_GOOGLE) :
                this.market.open(ID_MARKET_IOS);
        }
    }
    checkNews(userId) {
        if (this.newsSubscription) return;
        this.newsSubscription = this.newsProvider
            .getNewsByUser(userId)
            .subscribe((news) => {
                if (news && news.length > 0) this.showNewsModal(news);
            });
    }
    showNewsModal(news) {
        let now = this.generalProvider.getCalculatedTime().format('YYYY-MM-DD');
        news.forEach((n) => {
            if (
                moment(now, 'YYYY-MM-DD').isBetween(
                    moment(n.dateFrom, 'YYYY-MM-DD'),
                    moment(n.dateTo, 'YYYY-MM-DD'),
                    null,
                    '[]'
                )
            ) {
                let newsModal = this.modalCtrl.create(
                    NewsmodalPage, {
                        news: n,
                        nav: this.navCtrl
                    }, {
                        cssClass: 'newsModal'
                    }
                );
                this.newsProvider.updateSended(n);
                newsModal.present();
            }
        });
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
        let menu = this.menuCtrl.get('myMenu');
        menu.swipeEnable(true);
        this.platform.ready().then(() => {
            if (this.platform.is('cordova')) {
                Keyboard.disableScroll(false);
            }
        });
    }
    ionViewWillLeave() {
        this.platform.ready().then(() => {
            if (this.platform.is('cordova')) {
                Keyboard.disableScroll(false);
            }
        });
    }
    async startLocationInterval() {
        new Promise((resolve) => {
            var locationInterval1 = setInterval(() => {
                if (this.enteredSwal) {
                    clearInterval(locationInterval1);
                } else {
                    this.checkLocationPermission();
                }
                resolve(true)
            }, 5000);
        });
    }
    async startSecondInterval() {
        new Promise((resolve) => {
            var locationInterval2 = setInterval(() => {
                if (this.enteredSwal) {
                    clearInterval(locationInterval2);
                } else {
                    this.checkLocationPermission();
                }
            }, 5000);
            resolve(true);
        });
    }
    async activateLocationSwalAndroid() {
        this.enteredSwal = true;
        const swal = await this.swalProvider.showActivateLocation();
        if (!swal.value) return this.nav.setRoot(LocationerrorPage);
        Diagnostic.getLocationAuthorizationStatus().then((success) => {
            if (success == DENIED_ALWAYS) {
                this.nav.setRoot(LocationerrorPage);
            } else {
                Diagnostic.requestLocationAuthorization().then(
                    () => {
                        this.enteredSwal = false;
                        this.startSecondInterval();
                    },
                    () => {
                        this.nav.setRoot(LocationerrorPage);
                    }
                );
            }
        });
    }
    async activateLocationSwalIos(navPop = false) {
        this.enteredSwal = true;
        const swal = await this.swalProvider.showActivateLocation();
        if (swal.value) {
            return this.nav.push(IoslocationerrorPage);
        } else if (navPop) {
            this.nav.pop();
        }
    }
    async activateGPS() {
        this.enteredSwal = true;
        await this.swalProvider.showActivateLocation(false);
        LocationAccuracy.canRequest().then((canRequest: boolean) => {
            if (canRequest) {
                LocationAccuracy.request(
                    LocationAccuracy.REQUEST_PRIORITY_HIGH_ACCURACY
                ).then(
                    () => {
                        this.enteredSwal = false;
                        this.activateLocationCheck();
                    },
                    () => {
                        this.nav.setRoot(LocationerrorPage);
                    }
                );
            } else {
                this.nav.setRoot(LocationerrorPage);
            }
        });
    }
    checkLocationEventSub() {
        this.events.subscribe('checkLocationEvent', () =>
            this.checkLocationPermission()
        );
    }
    hideLoader() {
        this.loadingProvider.dismiss();
    }
    checkLocationPermission() {
        if (
            this.platform.is('cordova') &&
            (this.platform.is('android') || this.platform.is('ios'))
        ) {
            this.activateLocationCheck();
            this.platform.resume.subscribe(() => {
                Diagnostic.getLocationAuthorizationStatus().then((status) => {
                    this.requestAuthorization(status);
                });
            });
        }
    }
    async activateLocationCheck() {
        try {
            const success = await Diagnostic.isLocationEnabled();
            if (!success) {
                this.activateGPS();
            }
            const auth = await Diagnostic.isLocationAuthorized();
            if (!auth) {
                if (this.platform.is('ios')) {
                    const locationAuthStatus =
                        await Diagnostic.getLocationAuthorizationStatus();
                    if (locationAuthStatus.toUpperCase() !== NOT_DETERMINED) {
                        return this.activateLocationSwalIos();
                    }
                }
                const status = await Diagnostic.requestLocationAuthorization();
                if (this.locationDeniedStatus.includes(status)) {
                    this.requestAuthorization(status);
                }
            }
        } catch (e) {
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
        this.tableProvider.tableOpeningFamilySubject.subscribe((res) => {
            if (res) {
                let tableFamily = res;
                let openedTable: TableOpening =
                    this.tableProvider.getTableOpeningFromFamily();
                this.storeProvider.getStoreById(tableFamily.storeId).then(
                    async (st) => {
                            let store = st;
                            if (tableFamily && openedTable) {
                                if (tableFamily.pending && !openedTable.paymentId) {
                                    this.tableProvider.stopSubscriptionToTableFamily();
                                    this.nav.setRoot(HomeSelectorPage);
                                    this.swalProvider.cancelCash();
                                    this.loadingProvider.dismiss();
                                    return;
                                } else if (
                                    openedTable.payingForAll &&
                                    !openedTable.closed &&
                                    (!this.navCtrl.getActive() ||
                                        this.navCtrl.getActive().component !== CloseTableCheckoutPage)
                                ) {
                                    this.loadingProvider.present();
                                    this.nav.insertPages(0, [{
                                            page: TableOpeningLandingPage,
                                            params: {
                                                storeId: tableFamily.storeId
                                            },
                                        },
                                        {
                                            page: CloseTableCheckoutPage,
                                            params: {
                                                store: store
                                            }
                                        },
                                    ]);
                                } else if (openedTable.paidByOther && !openedTable.closed) {
                                    await this.loadingProvider.dismiss();
                                    this.nav.setRoot(TableOpeningLandingPage, {
                                        storeId: tableFamily.storeId,
                                    });
                                } else if (
                                    openedTable.cashPaymentConfirmed ||
                                    tableFamily.closed ||
                                    openedTable.closed
                                ) {
                                    if (
                                        !this.navCtrl.getActive() ||
                                        this.navCtrl.getActive().component !== PaymentResultPage
                                    ) {
                                        const consumption =
                                            openedTable &&
                                            (openedTable.discountAmmount > 0 ||
                                                openedTable.totalToPay > 0);
                                        this.events.publish('closeCashSwal');
                                        this.nav.setRoot(PaymentResultPage, {
                                            store: store,
                                            noConsumption: !consumption,
                                            paymentAccepted: true,
                                            cash: openedTable.cashPaymentConfirmed,
                                        });
                                        this.loadingProvider.dismiss();
                                    }
                                } else if (this.tableProvider.getFirstTimeHeard()) {
                                    if (
                                        openedTable.confirmationCash &&
                                        !openedTable.cashPaymentConfirmed &&
                                        (!this.navCtrl.getActive() ||
                                            this.navCtrl.getActive().component !==
                                            CloseTableCheckoutPage)
                                    ) {
                                        this.nav.insertPages(0, [{
                                                page: TableOpeningLandingPage,
                                                params: {
                                                    storeId: tableFamily.storeId
                                                },
                                            },
                                            {
                                                page: CloseTableCheckoutPage,
                                                params: {
                                                    store: store
                                                }
                                            },
                                        ]);
                                    } else {
                                        if (openedTable.isPayingFlow) {
                                            this.tableProvider.transactionIsOnPayPage(
                                                openedTable,
                                                false
                                            );
                                        }
                                        this.nav.setRoot(TableOpeningLandingPage, {
                                            storeId: tableFamily.storeId,
                                        });
                                    }
                                }
                                this.tableProvider.setFirsTimeHeard(false);
                            }
                        },
                        (err) => {
                            this.swalProvider.showInfo(err, 'error');
                        }
                );
            }
        });
        if (
            this.user &&
            this.user.currentFamilyOpened &&
            this.user.currentFamilyOpened != ''
        ) {
            this.tableProvider.InitializeSubscriptionToTableOpeningFamily(
                this.user.currentFamilyOpened
            );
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
        if (!this.subscribedToNetworkStatus && this.platform.is('cordova')) {
            this.subscribedToNetworkStatus = true;
        }
    }
    databaseError() {
        this.swalProvider.showInfo(ERROR_DATABASE, 'error');
    }
    pushsetup() {
        const options: PushOptions = {
            android: {
                senderID: 'here you SENDER IR from FCM',
            },
            ios: {
                alert: 'true',
                badge: true,
                sound: 'false',
            },
            windows: {},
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
        pushObject
            .on('error')
            .subscribe((error) => console.error(error));
    }
    async openPage(page) {
        // Reset the content nav to have just this page
        // we wouldn't want the back button to show in this scenario
        let cart = this.cartProvider.get();
        if (cart && cart.total > 0) {
            const swal = await this.swalProvider.showClearCart();
            if (swal.value) {
                this.cartProvider.emptyCart();
                this.proceedOpenPage(page);
            }
        } else {
            this.proceedOpenPage(page);
        }
    }
    proceedOpenPage(page) {
        const pageTitle = page.title.replace(/\s/g, '')
        if (pageTitle) {
            this.analyticsProvider.logEvent(LogEvents.MENU_OPTION + pageTitle);
        }
        if (page.title === MOBILE_PAGE_TITLES.HELP_TITLE) {
            this.nav.push(page.component, {
                fromHome: true
            });
        }
        if (page.title === MOBILE_PAGE_TITLES.DISCOUNTS) {
            this.nav.push(page.component, {
                navigation: NAVIGATION_TA,
                fromRecommended: true,
                viewType: VIEW_TYPE,
                user: this.user,
                market: 0,
                menuToogle: true
            });
        } else if (page.title === MOBILE_PAGE_TITLES.CONTACT_TITLE) {
            this.commonCodeProvider.goToLiveService(this.user);
        } else if (page.title === MOBILE_PAGE_TITLES.OFFER_TITLE) {
            this.nav.push(page.component, {
                menuToogle: true
            });
        } else {
            if (
                !(
                    page.title == MOBILE_PAGE_TITLES.HOME_SELECTOR_TITLE &&
                    this.tableProvider.getCurrentTableOpeningFamily()
                )
            ) {
                this.nav.push(page.component);
            } else {
                this.checkTableOpeningFamily();
            }
        }
    }
    initGuestProviders() {
        this.itemProvider.init();
        this.categoryProvider.init();
        this.newCategoryProvider.init();
    }
    redirectAfterLogin() {
        let currentRootPage = this.nav.getByIndex(0);
        if (currentRootPage && currentRootPage.component !== LoginPage) {
            //redirect to previous page to login/register
            let redirectToLanding = true;
            const loginViews = [LoginPage, LoginWithMailPage, RegisterPage];
            this.nav.getViews().forEach((view) => {
                if (loginViews.indexOf(view.component) !== -1) {
                    this.nav.removeView(view);
                } else if (view.component != LandingPage) {
                    redirectToLanding = false;
                }
            });
            if (redirectToLanding) {
                this.nav.setRoot(LandingPage);
            }
        } else {
            this.nav.setRoot(HomeSelectorPage);
        }
    }
    login() {
        this.nav.push(LoginPage);
    }
    // logout
    async logout() {
        await this.userProvider.logout();
        this.storage.remove('token');
        this.loadingProvider.dismiss();
        this.userProvider.setCurrentUser(null);
        this.user = null;
        this.firstLoad = true;
        this.firstLoadCheck = true;
        if (this.userSubscription) this.userSubscription.unsubscribe();
    }
}