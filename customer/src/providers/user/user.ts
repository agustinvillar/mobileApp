import { LoadingProvider } from './../loading/loading';
import { LogProvider } from './../log/log';
import { GeneralProvider } from './../API/general/general';
import {
    API_URL, APP_VERSION,
    BOOKING_PROXIMITY_MIN_LIMIT,
    BOOKING_PROXIMITY_MAX_LIMIT,
    BOOKING_ORDER_CANCEL_LIMIT,
    GOOGLE_WEB_CLIENT_ID,
    TIMEOUT_SESION_EXPIRED,
    DEPARMENT_DEFAULT,
    CITY_DEFAULT,
} from './../constants';
import { Injectable } from '@angular/core';
import { AngularFireAuth } from 'angularfire2/auth';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { User } from "../../models/user";
import { CartProvider } from '../cart/cart';
import { OrderProvider } from "../order/order";
import { BookingProvider } from "../booking/booking";
import { TakeAwayOpeningProvider } from "../takeAway/takeAway";
import { PaymentProvider } from "../payment/payment";
import { NotificationUserProvider } from '../notificationUser/notificationUser';
import { NewCategoryProvider } from "../newCategory/newCategory";
import { NotificationProvider } from "../notification/notification";
import firebase from 'firebase/app';
import 'firebase/auth';
import 'rxjs/add/operator/take';
import { Events, Platform, AlertController } from 'ionic-angular';
import { Observable } from 'rxjs';
import { TableProvider } from '../table/table';
import { HttpHeaders, HttpClient } from '@angular/common/http';
import { Storage } from '@ionic/storage';
import { JsonWebToken } from '../../models/jwt';
import { SwalProvider } from '../swal/swal';
import { SRIntegrationProvider } from '../SRIntegration/SRIntegration';
import { firebaseConfig } from './../constants';
import { Geolocation } from '@ionic-native/geolocation';
import { NativeGeocoderReverseResult, NativeGeocoder } from '@ionic-native/native-geocoder';
import { CommonCodeProvider } from '../commonCode/commonCode';
import { StoreProvider } from '../store/store';
import moment from 'moment';
import * as Enums from '../../providers/enums';
import { ERROR_LOGIN, EXPIRED_SESSION, ERROR_INVALID_USER } from '../../providers/errors';
import { OfferCuponUser } from '../../models/offerCuponUser';
import { OfferCuponProvider } from '../offerCupon/offerCupon';
import { ItemProvider } from '../item/item';
import { ErrorLog } from '../../models/ErrorLog';
import { AnalyticsProvider } from '../analytics/analytics';
import { ERROR_INVALID_DATE } from '../messages';

export enum ViewTypes {
    BOOKING, SCHEDULE_DISH, EAT_IN_RESTAURANT, TAKE_AWAY, MARKET_PLACE, JOIN_TABLE
}

export type GuestCityData = {
    city: string,
    department: string
};
@Injectable()
export class UserProvider {
    readonly APP_SOURCE_ID = 0;
    readonly GOOGLE_SOURCE_ID = 1;
    readonly FACEBOOK_SOURCE_ID = 2;
    readonly APPLE_SOURCE_ID = 3;
    readonly PHONNE_SOURCE_ID = 4;
    readonly OAUTH_GOOGLE = 'google.com';
    readonly OAUTH_APPLE = 'apple.com';
    readonly OAUTH_PASSWORD = 'password';
    readonly ACCOUNT_CREDENTIAL_ERROR = 'auth/account-exists-with-different-credential';
    readonly USER_TYPE_CUSTOMER = 2;
    private userCollection: AngularFirestoreCollection<User>;
    private authUser: firebase.User;
    public currentUser: User;
    private loggedIn: boolean;
    public hasTakeAwayOpened: boolean;
    public takeAway: boolean;
    public navigation: ViewTypes;
    secondaryApp: firebase.app.App;
    phoneVerified?: boolean;
    users: Observable<User[]>;
    user: User;
    public isRegistering;
    currentFbCredential: firebase.auth.OAuthCredential;
    guestLocation: {
        city: string,
        department: string
    };
    locationChecked: boolean;
    public google: any;
    public facebook: any;
    confirmationResult: firebase.auth.ConfirmationResult;
    constructor(
        public afAuth: AngularFireAuth, public afs: AngularFirestore, public cartProvider: CartProvider,
        public orderProvider: OrderProvider, public bookingProvider: BookingProvider,
        public tableProvider: TableProvider, public notificationProvider: NotificationProvider, public notificationUserProvider: NotificationUserProvider,
        public newCategoryProvider: NewCategoryProvider, public takeAwayProvider: TakeAwayOpeningProvider, public paymentProvider: PaymentProvider,
        public events: Events, public generalProvider: GeneralProvider, public offerCuponProvider: OfferCuponProvider,
        public http: HttpClient, public storage: Storage, public logProvider: LogProvider,
        public swalProvider: SwalProvider, public loadingProvider: LoadingProvider, private geolocation: Geolocation,
        public commonCodeProvider: CommonCodeProvider, public storeProvider: StoreProvider,
        public platform: Platform, public srIntegrationProvider: SRIntegrationProvider,
        public itemProvider: ItemProvider, public nativeGeocoder: NativeGeocoder,
        private alertController: AlertController,
        private analyticsProvider: AnalyticsProvider
    ) {
        this.userCollection = this.afs.collection<User>('customers');
        this.users = this.userCollection.valueChanges();
        this.secondaryApp = firebase.initializeApp(firebaseConfig, "Secondary");
        this.logoutDotNet();
        this.calculateDistanceEveryFiveMinutes();
        this.platform.ready().then(() => {
            this.facebook = (<any>window).facebookConnectPlugin;
            if (this.platform.is('cordova')) {
                this.google = (<any>window).window.plugins.googleplus;
            }
        });
    }
    verifyNumber(phoneNumber: string, code: string) {
        return this.generalProvider.getJsonWebToken('verifyNumber').then(token => {
            return this.http.post(API_URL + 'api/Login/ValidatePhoneCode', {
                Phone: phoneNumber,
                Code: code,
                Email: this.currentUser.email
            }, {
                headers: new HttpHeaders().append('Authorization', token).append('content-type', 'application/json')
            }).toPromise();
        });
    }
    setNavigation(ViewTypes) {
        this.navigation = ViewTypes;
    }
    async logoutDotNet() {
        this.events.subscribe('LogoutDotNet', () => {
            this.storage.ready().then(() => {
                this.storage.get("token").then((token) => {
                    if (token) {

                        this.logout().then(() => {
                            if (!this.isRegistering) {
                                this.swalProvider.showInfo(EXPIRED_SESSION, 'error');
                                new Promise((resolve) => {
                                    let timeout = setTimeout(() => {
                                        this.events.publish('user:logout');
                                        clearTimeout(timeout);
                                        resolve(true)
                                    }, TIMEOUT_SESION_EXPIRED);
                                });
                            }
                            this.hideLoader();
                        });

                    } else {
                        this.events.publish('user:logout');
                    }
                });
            });
        });
    }
    async calculateDistanceEveryFiveMinutes() {
        new Promise((resolve) => {
            this.commonCodeProvider.setInterval(() => {
                if (this.currentUser) {
                    this.updateUserPosition().then(res => {
                        this.storeProvider.calculateDistance(this.currentUser.lat, this.currentUser.long);
                    });
                }
                resolve(true)
            }, 1000 * 60);
        });
    }
    getNavigation() {
        return this.navigation;
    }
    /**
     * login by email
     * @param email 
     * @param password 
     * @returns 
     */
    login(email, password) {
        return Observable.create(observer => {
            this.authenticateInDotNet(email, password).then(() => {
                this.afAuth.auth.signInWithEmailAndPassword(email, password).then(() => {
                    this.updateUserPosition();
                    observer.next();
                }).catch(e => {
                    if (e.statusText == 'Unknown Error') {
                        this.analyticsProvider.logEvent(Enums.LogEvents.ERROR_LOGIN);
                        this.swalProvider.showInfo(ERROR_LOGIN, 'error');
                        this.hideLoader()
                        return;
                    }
                    this.swalProvider.showInfo(ERROR_INVALID_USER, 'error');
                    this.hideLoader();
                });
            }).catch(e => {
                if (e.statusText == 'Unknown Error') {
                    this.analyticsProvider.logEvent(Enums.LogEvents.ERROR_LOGIN);
                    this.hideLoader();
                    this.swalProvider.showInfo(ERROR_LOGIN, 'error');
                    return;
                }
                this.storage.remove('token');
                this.swalProvider.showInfo(ERROR_INVALID_USER, 'error');
                this.hideLoader();
            });
        });
    }
    /**
     * login by phone
     * @param phone 
     * @param password 
     * @param veririicateCap 
     * @returns 
     */
    loginPhone(phone, password, veririicateCap) {
        return Observable.create(observer => {
            this.authenticateInDotNetPhone(phone, password).then(() => {
                this.afAuth.auth.signInWithPhoneNumber(phone, veririicateCap).then(res => {
                    this.confirmationResult = res;
                    this.hideLoader();
                    this.showVerification();
                    this.updateUserPosition();
                    observer.next();
                }).catch(e => {
                    if (e.statusText == 'Unknown Error') {
                        this.analyticsProvider.logEvent(Enums.LogEvents.ERROR_LOGIN);
                        this.swalProvider.showInfo(ERROR_LOGIN, 'error');
                        this.hideLoader()
                        return;
                    }
                    this.swalProvider.showInfo(ERROR_INVALID_USER, 'error');
                    this.hideLoader();
                });
            }).catch(e => {
                if (e.statusText == 'Unknown Error') {
                    this.analyticsProvider.logEvent(Enums.LogEvents.ERROR_LOGIN);
                    this.hideLoader();
                    this.swalProvider.showInfo(ERROR_LOGIN, 'error');
                    return;
                }
                this.storage.remove('token');
                this.swalProvider.showInfo(ERROR_INVALID_USER, 'error');
                this.hideLoader();
            });
        });
    }
    /**
     * Open modal to enter the code
     * @returns 
     */
    async showVerification() {
        const alert = await this.alertController.create({
            title: '<h1>Congratulations!</h1>',
            cssClass: 'alert-login-new',
            message: '<p class="alert-text-title">Ingrese el código de <br> confirmación.</p>',
            inputs: [{
                name: 'otp',
                type: 'text',
                placeholder: 'Código de 6 dígitos',
            }],
            buttons: [{
                text: 'Siguiente',
                handler: (res) => {
                    if (res && res.otp) {
                        this.enterVerificationCode(res.otp).then(
                            userData => {
                                /**
                                 * Login user
                                 */
                                this.events.publish("user:oAuthLogin", true);
                                this.loginDotNetOAuth(userData, this.PHONNE_SOURCE_ID);
                            }
                        ).catch(() => {
                            this.swalProvider.showInfo(ERROR_LOGIN, 'error');
                        });
                    }
                }
            }]
        });
        await alert.present();
    }
    /**
     * verify is user logged
     * @returns 
     */
    isLoggedIn() {
        return this.loggedIn;
    }
    setLoggedIn() {
        this.loggedIn = true;
    }
    isEmailUsed(email) {
        return this.afAuth.auth.fetchSignInMethodsForEmail(email);
    }
    forgotPassword(email: any) {
        return this.afAuth.auth.sendPasswordResetEmail(email);
    }
    async logout() {
        this.storage.remove('token');
        this.currentUser = null;
        this.destroyProviders();
        this.loggedIn = false;
        await this.afAuth.auth.signOut();
    }
    getCurrentUser() {
        return this.currentUser;
    }
    setCurrentUser(user: User) {
        this.currentUser = user;
        this.events.publish("userUpdated");
    }
    getWaitersOnce(storeId) {
        let waiter;
        let waiters = [];
        let query = firebase.firestore().collection('admins').where('storeId', '==', storeId).where('userType', '==', 'Mozo');
        return new Promise<Array<User>>((resolve, reject) => {
            query.get().then(snapshot => {
                if (!snapshot.empty) {
                    snapshot.forEach(doc => {
                        waiter = doc.data() as User;
                        waiter.id = doc.id;
                        waiters.push(waiter);
                    });
                }
                resolve(waiters);
            });
        });
    }
    removeFirstLogin() {
        return this.afs.doc<User>('customers/' + this.authUser.uid).update({
            firstLogin: false,
        });
    }
    hideLoader() {
        this.loadingProvider.dismiss();
    }
    /**
     * Register email
     * @param name 
     * @param email 
     * @param password 
     * @returns 
     */
    registerDotNet(name, email, password) {
        const options = {
            headers: new HttpHeaders().append('Content-Type', 'application/json')
        };
        const url = API_URL + 'api/Login/CreateUser';
        const body = {
            "UserName": name,
            "Password": password,
            "Email": email,
            "UserType": 2,
            "RegisterFrom": this.APP_SOURCE_ID,
            "UId": null
        };
        return this.http.post<any>(url, body, options).toPromise();
    }
    /**
     * Register phone
     * @param phone 
     * @param email 
     * @param password 
     * @returns 
     */
    registerDotNetPhone(phone, email, password) {
        const options = {
            headers: new HttpHeaders().append('Content-Type', 'application/json')
        };
        const url = API_URL + 'api/Login/CreateCustomer';
        const body = {
            "Email": email,
            "PhoneNumber": phone,
            "Password": password,
        };
        return this.http.post<any>(url, body, options).toPromise();
    }
    /**
     * is Mail verified
     * @returns 
     */
    isMailVerified() {
        this.authUser.reload();
        return true;
    }
    add(uid: string, user: User) {
        return this.afs.doc<User>('customers/' + uid).set(user);
    }
    update(user: User) {
        this.currentUser = user;
        this.updateUserDotNet(user);
        return this.afs.doc<User>('customers/' + this.authUser.uid).update(user);
    }
    updateFromId(user: User) {
        this.currentUser = user;
        return this.afs.doc<User>('customers/' + user.id).update(user);
    }
    /**
     * Update data user 
     * @param user 
     */
    updateUserDotNet(user: User) {
        this.generalProvider.getJsonWebToken('updateUserDotNet').then(token => {
            const url = API_URL + 'api/Login/SetUser';
            const body = {
                UserName: user.name,
                Email: user.email,
                PhoneNumber: user.phone
            }
            const options = {
                headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token)
            }
            this.http.put(url, body, options).subscribe();
        });
    }
    /**
     * update session
     * @param user 
     * @returns 
     */
    updateCurrentSession(user) {
        this.currentUser = user;
        return this.afs.doc<User>('customers/' + this.authUser.uid).update({
            currentSession: user.currentSession,
        });
    }
    addBooking() {
        const documentReference = this.afs.doc<User>('customers/' + this.authUser.uid);
        // running the transaction
        return firebase.firestore().runTransaction(t => {
            return t.get(documentReference.ref)
                .then(doc => {
                    let user = doc.data();
                    if (user.bookingAmount) {
                        user.bookingAmount++;
                    } else {
                        user.bookingAmount = 1;
                    }
                    t.update(documentReference.ref, {
                        updatedAt: Date.now(),
                        bookingAmount: user.bookingAmount,
                    });
                });
        });
    }
    addNotAssistedBooking() {
        const documentReference = this.afs.doc<User>('customers/' + this.authUser.uid);
        // running the transaction
        return firebase.firestore().runTransaction(t => {
            return t.get(documentReference.ref)
                .then(doc => {
                    let user = doc.data();
                    if (user.bookingNotAssisted) {
                        user.bookingNotAssistedt++;
                    } else {
                        user.bookingNotAssisted = 1;
                    }
                    user.bookingShowUpPercent = 100 - (user.bookingNotAssisted * 100 / user.bookingAmount);
                    t.update(documentReference.ref, {
                        updatedAt: Date.now(),
                        bookingNotAssisted: user.bookingNotAssisted,
                        bookingShowUpPercent: user.bookingShowUpPercent,
                    });
                });
        });
    }
    updateFavs(user: User) {
        this.currentUser = user;
        return this.afs.doc<User>('customers/' + this.authUser.uid).update({
            favorites: user.favorites,
        });
    }
    addOfferCupon(couponUser: OfferCuponUser) {
        if (!this.currentUser.offerCupons) {
            this.currentUser.offerCupons = new Array<OfferCuponUser>();
        }
        return this.afs.doc<User>('customers/' + this.authUser.uid).update({
            offerCupons: [...this.currentUser.offerCupons, couponUser]
        });
    }
    solveDebt(user: User) {
        return this.afs.doc<User>('customers/' + this.authUser.uid).update({
            morose: false,
            // debt:null,
        });
    }
    getCurrent() {
        return this.afs.doc<User>('customers/' + this.authUser.uid).valueChanges();
    }
    updateCurrentCity(lat, long, currentCity, currentDepartment) {
        return this.afs.doc<User>('customers/' + this.authUser.uid).update({
            currentCity: currentCity,
            currentDepartment: currentDepartment,
            lat: lat,
            long: long
        })
    }
    updateCurrentDevice(manufacturer, model) {
        return this.afs.doc<User>('customers/' + this.authUser.uid).update({
            currentManufacturer: manufacturer,
            currentModel: model,
        })
    }
    // init other service providers with userId
    initProviders(authData: firebase.User) {
        // set current user
        this.authUser = authData;
        this.itemProvider.init();
        this.newCategoryProvider.init();
        this.cartProvider.init(authData.uid);
        this.orderProvider.init(authData.uid);
        this.tableProvider.init(authData);
        this.takeAwayProvider.init(authData.uid);
        this.paymentProvider.init(authData.uid);
        this.notificationUserProvider.init(authData.uid);
        //this.tableMovementsProvider.init(authData.uid);
        this.bookingProvider.init(authData.uid);
        this.notificationProvider.init(authData.uid);
        this.srIntegrationProvider.init();
        this.offerCuponProvider.init();
    }
    bookingChecks(publishEvent) {
        let bookings = this.bookingProvider.getBookings();
        this.bookingProvider.bookingCloseToNow = null;
        let store;
        if (bookings && this.currentUser) {
            for (let booking of bookings) {
                if (booking.bookingState == Enums.bookingStatus.Aceptada) {
                    let distanceCalulated = this.commonCodeProvider.distance(this.currentUser.lat, this.currentUser.long, booking.store.lat, booking.store.long);
                    booking.store.distanceFromUser = Number(this.commonCodeProvider.financial(distanceCalulated));
                    let now = this.generalProvider.getCalculatedTime();
                    let bookDate = moment(booking.bookingDate, "YYYY-MM-DD HH:mm");
                    let bookDateSubstracted = moment(booking.bookingDate).subtract(BOOKING_PROXIMITY_MIN_LIMIT, 'minutes').format("YYYY-MM-DD HH:mm");
                    let bookDateAdded = moment(booking.bookingDate).add(BOOKING_PROXIMITY_MAX_LIMIT, 'minutes').format("YYYY-MM-DD HH:mm");

                    if (bookDateAdded != ERROR_INVALID_DATE) {

                        if (now.isAfter(bookDateAdded)) {
                            store = this.storeProvider.findStoreById(booking.store.id);
                            this.storeProvider.cancelBookingTransaction(bookDate, booking.guestQuantity, store).then(res => {
                                this.orderProvider.cancelBookingOrders(booking);
                                this.bookingProvider.caduceBooking(booking.id);
                                this.addNotAssistedBooking();
                            });
                        }

                        booking.canCancel = bookDate.diff(now, 'minutes') > BOOKING_ORDER_CANCEL_LIMIT;
                        if (now.isBefore(moment(bookDateSubstracted)) || now.isAfter(moment(bookDateAdded))) {
                            booking.bookingDisabled = true;
                        } else {
                            booking.bookingDisabled = false;
                            this.bookingProvider.bookingCloseToNow = booking;
                            if (publishEvent) this.events.publish("bookingIsClose", booking);
                        }
                    }
                } else {
                    booking.bookingDisabled = true;
                    booking.canCancel = false;
                }
            }
        }
    }
    destroyProviders() {
        this.cartProvider.clearCart();
        this.orderProvider.destroy();
        this.tableProvider.destroy();
        this.takeAwayProvider.destroy();
        this.paymentProvider.destroy();
        this.notificationProvider.destroy();
        this.bookingProvider.destroy();
    }
    registerCurrentSession() {
        this.currentUser.currentSession = Date.now();
        this.updateCurrentSession(this.currentUser);
        this.registerCurrentVersion();
    }
    registerCurrentVersion() {
        let write = false;
        this.getCurrentVersion().then(res => {
            let doc: any = res;
            let versions = {
                records: []
            };
            if (doc && doc.versions && doc.versions.records && doc.versions.records.length > 0) {
                let lastInstalled = doc.versions.records[doc.versions.records.length - 1].version;
                if (APP_VERSION != lastInstalled) {
                    this.addVersion(doc.versions);
                    write = true;
                }
                versions = doc.versions;
            } else {
                this.addVersion(versions);
                write = true;
            }
            if (write) {
                this.afs.doc('customerVersions/' + this.authUser.uid).set({
                    versions: versions,
                    email: this.authUser.email,
                });
            }
        }, err => { })
    }
    addVersion(versions) {
        versions.records.push({
            version: APP_VERSION,
            date: this.generalProvider.getCalculatedTime().format('YYYY-MM-DD HH:mm'),
        })
    }
    getCurrentVersion() {
        let versions;
        const db = firebase.firestore();
        const document = db.doc('customerVersions/' + this.authUser.uid);
        return new Promise((resolve, reject) => {
            return document.get().then(doc => {
                if (doc.exists) {
                    versions = doc.data();
                    versions.id = doc.id;
                    resolve(versions);
                } else {
                    resolve(false);
                }
            }).catch(() => {
                resolve(false);
            })
        });
    }
    /**
     * Login Facebook
     */
    async loginWithFacebook() {
        this.loadingProvider.present();
        try {
            this.facebook.login(['email'], (response) => {
                this.currentFbCredential = firebase.auth.FacebookAuthProvider.credential(response.authResponse.accessToken);
                firebase.auth().signInWithCredential(this.currentFbCredential).then((result) => {
                    this.events.publish("user:oAuthLogin", true);
                    this.loginDotNetOAuth(result.user, this.FACEBOOK_SOURCE_ID);
                }).catch((error) => {
                    const err: ErrorLog = {
                        error: JSON.stringify(error),
                        extraData: JSON.stringify(error),
                        userId: null,
                        page: "userProvider",
                        function: "loginWithFacebook",
                        module: "mobileApp",
                        type: 'loginWithFacebook'
                    }
                    this.logProvider.trackingError(err);
                    this.showLoginError(error);
                    this.loadingProvider.dismiss();
                });
            }, (error) => {
                const err: ErrorLog = {
                    error: JSON.stringify(error),
                    extraData: JSON.stringify(error),
                    userId: null,
                    page: "userProvider",
                    function: "loginWithFacebook",
                    module: "mobileApp",
                    type: 'loginWithFacebook'
                }
                this.logProvider.trackingError(err);
                this.showLoginError(error);
                this.loadingProvider.dismiss();
            });
        } catch (error) {
            const err: ErrorLog = {
                error: JSON.stringify(error),
                extraData: JSON.stringify(error),
                userId: null,
                page: "userProvider",
                function: "loginWithFacebook",
                module: "mobileApp",
                type: 'loginWithFacebook'
            }
            this.logProvider.trackingError(err);
            this.showLoginError(error);
            this.loadingProvider.dismiss();
        }
    }
    /**
     * Validate credentials google
     * @param response 
     */
    async verifyGoogleLogin(response) {
        const googleCredential = firebase.auth.GoogleAuthProvider.credential(response.idToken);
        firebase.auth().signInWithCredential(googleCredential).then((result) => {
            this.events.publish("user:oAuthLogin", true);
            this.loginDotNetOAuth(result.user, this.GOOGLE_SOURCE_ID);
        }).catch((error) => {
            const err: ErrorLog = {
                error: JSON.stringify('error ' + error),
                extraData: JSON.stringify('error ' + error),
                userId: null,
                page: "userProvider",
                function: "verifyGoogleLogin",
                module: "mobileApp",
                type: 'verifyGoogleLogin'
            }
            this.logProvider.trackingError(err);
            this.showLoginError(error);
            this.loadingProvider.dismiss();
        });
    }
    /**
     * Login Google
     * @param linkAccounts 
     */
    async loginWithGoogle() {
        this.loadingProvider.present();
        try {
            this.google.login({
                'webClientId': GOOGLE_WEB_CLIENT_ID,
                'offline': true
            }, (response) => {
                this.verifyGoogleLogin(response);
            }, (error) => {
                console.error('error' + error);
                const err: ErrorLog = {
                    error: JSON.stringify(error),
                    extraData: JSON.stringify(error),
                    userId: null,
                    page: "userProvider",
                    function: "loginWithGoogle",
                    module: "mobileApp",
                    type: 'loginWithGoogle'
                }
                this.logProvider.trackingError(err);
                this.showLoginError(error);
                this.loadingProvider.dismiss();
            });
        } catch (error) {
            const err: ErrorLog = {
                error: JSON.stringify(error),
                extraData: JSON.stringify(error),
                userId: null,
                page: "userProvider",
                function: "loginWithGoogle",
                module: "mobileApp",
                type: 'loginWithGoogle'
            }
            this.logProvider.trackingError(err);
            this.showLoginError(error);
            this.loadingProvider.dismiss();
        }
    }
    async loginWithApple(linkAccounts: boolean = false) {
        return await this.loginWithFirebaseOAuth(
            new firebase.auth.OAuthProvider(this.OAUTH_APPLE),
            this.APPLE_SOURCE_ID,
            linkAccounts
        );
    }
    async loginWithFirebaseOAuth(provider, source: number, linkAccounts: boolean = false) {
        try {
            this.loadingProvider.present();
            this.events.publish("user:oAuthLogin", true);
            provider.setCustomParameters({
                locale: 'es'
            });
            await firebase.auth().signInWithRedirect(provider);
            const result = await firebase.auth().getRedirectResult();
            return linkAccounts ? result : this.loginDotNetOAuth(result.user, source);
        } catch (error) {
            if (source === this.FACEBOOK_SOURCE_ID && error.code === this.ACCOUNT_CREDENTIAL_ERROR) {
                this.currentFbCredential = error.credential;
                return this.linkFbToExistingAccount(error.email);
            }
            this.showLoginError(error);
        }
    }
    async linkFbToExistingAccount(email: string) {
        let providers = await firebase.auth().fetchSignInMethodsForEmail(email);
        if (providers[0] === this.OAUTH_PASSWORD) {
            const swal = await this.swalProvider.showGeneric({
                title: `Ya existe una cuenta asociada a ${email}<br>Ingresa tu contraseña o intenta con otro método.`,
                type: 'warning',
                options: {
                    input: 'password',
                    inputPlaceholder: 'contraseña',
                    showCancelButton: true,
                    confirmButtonText: 'confirmar',
                    cancelButtonText: 'volver',
                    allowOutsideClick: false,
                    allowEscapeKey: false
                }
            });
            if (!swal.value) return this.showLoginError(ERROR_LOGIN);
            const existingAccount = await firebase.auth().signInWithEmailAndPassword(email, swal.value);
            await existingAccount.user.linkWithCredential(this.currentFbCredential);
            this.loginDotNetOAuth(existingAccount.user, this.FACEBOOK_SOURCE_ID);
        } else {
            const providerName = providers[0] === this.OAUTH_GOOGLE ? 'Google' : 'Apple';
            await this.swalProvider.showInfo(
                'Ya existe una cuenta asociada a ' + email + '.<br>Ingresa con ' + providerName + ' para continuar.',
                'warning'
            );
            let existingAccount;
            if (providers[0] === this.OAUTH_GOOGLE) {
                existingAccount = await this.loginWithGoogle();
            } else if (providers[0] === this.OAUTH_APPLE) {
                existingAccount = await this.loginWithApple(true);
            }
            await existingAccount.user.linkWithCredential(this.currentFbCredential);
            this.loginDotNetOAuth(existingAccount.user, this.FACEBOOK_SOURCE_ID);
        }
    }
    async loginDotNetOAuth(user, source) {
        try {
            await this.oAuthAuthenticateInDotNet(user, source);
            this.events.publish("user:oAuthLogin", false);
            this.updateUserPosition();
        } catch (error) {
            this.events.publish("user:oAuthLogin", false);
            this.storage.remove('token');
            this.hideLoader();
            error.statusText == 'Unknown Error' ?
                this.swalProvider.showInfo(ERROR_LOGIN, 'error') :
                this.swalProvider.showInfo(ERROR_INVALID_USER, 'error');
            const err: ErrorLog = {
                error: error,
                extraData: JSON.stringify(error),
                userId: null,
                page: "userProvider",
                function: "loginDotNetOAuth",
                module: "mobileApp",
                type: 'loginDotNetOAuth'
            }
            this.logProvider.addError(err);
        }
    }
    showLoginError(error) {
        this.events.publish("user:oAuthLogin", false);
        this.hideLoader();
        this.swalProvider.showInfo(ERROR_LOGIN, 'error');
        const err: ErrorLog = {
            error: error,
            extraData: JSON.stringify(error),
            userId: null,
            page: "userProvider",
            function: "showLoginError",
            module: "mobileApp",
            type: 'showLoginError'
        }
        this.logProvider.addError(err);
    }
    // create new user if not exist
    createUserIfNotExist(uid, user: User) {
        return this.afs.doc<User>('customers/' + uid).valueChanges().take(1).subscribe(snapshot => {
            // check if user does not exist
            if (!snapshot) {
                this.add(uid, user);
            }
        });
    }
    /**
     *get id user
     * @returns 
     */
    getUid() {
        return this.authUser.uid;
    }
    /**
     * get email user
     * @returns 
     */
    getEmail() {
        return this.authUser.email
    }
    getUserById(id) {
        return this.afs.doc<User>('customers/' + id).valueChanges();
    }
    getCurrentTakeAway() {
        return this.afs.doc<User>('customers/' + this.authUser.uid).valueChanges().subscribe(snapshot => {
            this.events.publish('takea', snapshot.didTakeAway);
        })
    }
    updateCustomerDebt(customer) {
        let data = JSON.parse(JSON.stringify(customer.bookingDebt));
        return this.afs.doc<User>('customers/' + this.authUser.uid).update({
            bookingDebt: data,
        });
    }
    updateRatingPrompt() {
        return this.afs.doc<User>('customers/' + this.authUser.uid).update({
            didPromptRate: true
        });
    }
    async verifyEmailDotNet() {
        this.generalProvider.getJsonWebToken('verifyEmailDotNet').then(token => {
            const url = API_URL + 'api/Login/VerifyEmail';
            const body = {
                Email: this.currentUser.email
            };
            const options = {
                headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token)
            };
            return this.http.post(url, body, options).toPromise();
        });
    }
    authenticateInDotNet(email: string, password: string) {
        return new Promise<string>((resolve, reject) => {
            const options = {
                headers: new HttpHeaders({
                    'Content-Type': 'application/json'
                })
            };
            const url = API_URL + 'api/Login/Authenticate';
            const body = {
                Email: email,
                Password: password
            };
            this.http.post<JsonWebToken>(url, body, options).subscribe(async response => {
                await this.storage.set('token', JSON.stringify(response));
                return resolve(response.AccessToken)
            }, error => {
                return reject(error);
            });
        });
    }
    authenticateInDotNetPhone(phone: string, password: string) {
        return new Promise<string>((resolve, reject) => {
            const options = {
                headers: new HttpHeaders({
                    'Content-Type': 'application/json'
                })
            };
            const url = API_URL + 'api/Login/Authenticate/Phone';
            const body = {
                Phone: phone,
                Password: password
            };
            this.http.post<JsonWebToken>(url, body, options).subscribe(async response => {
                await this.storage.set('token', JSON.stringify(response));
                return resolve(response.AccessToken)
            }, error => {
                return reject(error);
            });
        });
    }

    /**
     * Get token api
     * @param user 
     * @param source 
     * @returns 
     */
    oAuthAuthenticateInDotNet(user: any, source: number) {
        return new Promise<string>((resolve, reject) => {
            const options = {
                headers: new HttpHeaders({
                    'Content-Type': 'application/json'
                })
            };
            const url = API_URL + 'api/Login/CreateUser';
            const body = {
                UId: user.uid,
                UserName: this.getDataFromAccounts(user, 'displayName'),
                Email: this.getDataFromAccounts(user, 'email'),
                PhotoUrl: this.getDataFromAccounts(user, 'photoURL'),
                UserType: this.USER_TYPE_CUSTOMER,
                RegisterFrom: source
            };
            this.http.post<JsonWebToken>(url, body, options).subscribe(async response => {
                await this.storage.set('token', JSON.stringify(response));
                return resolve(response.AccessToken)
            }, error => {
                return reject(error);
            });
        });
    }
    // look for data in all social accounts linked to the user
    getDataFromAccounts(user, key: string) {
        if (user[key]) {
            return key == 'photoURL' ? this.checkFacebookPhoto(user[key]) : user[key];
        }
        let returnData = null;
        user.providerData.forEach(providerData => {
            if (providerData[key]) {
                returnData = providerData[key];
            }
        });
        return key == 'photoURL' ? this.checkFacebookPhoto(returnData) : returnData;
    }
    checkFacebookPhoto(photoUrl: string) {
        if (!photoUrl) {
            photoUrl = '';
        }
        return photoUrl.startsWith('https://graph.facebook.com') ? photoUrl + "?width=512&height=512" : photoUrl;
    }
    removeCurrentFamilyFromUser() {
        return this.afs.doc<User>('customers/' + this.authUser.uid).update({
            currentFamilyOpened: "",
        });
    }
    updateUserPhoneNumber(phone) {
        return this.afs.doc<User>('customers/' + this.authUser.uid).update({
            phone: phone,
        });
    }
    async getGuestCityData(): Promise<GuestCityData> {
        if (this.platform.is('cordova')) {
            if (this.commonCodeProvider.isLocationAuthorized() && !this.guestLocation) {
                const guestCurrentPosition = await this.geolocation.getCurrentPosition();
                const reserverseGeocoder: NativeGeocoderReverseResult[] = await this.nativeGeocoder.reverseGeocode(
                    guestCurrentPosition.coords.latitude,
                    guestCurrentPosition.coords.longitude
                );
                this.guestLocation = {
                    city: reserverseGeocoder[0].locality,
                    department: reserverseGeocoder[0].administrativeArea
                }
            }
            return this.guestLocation;
        }
        // return Montevideo for debugging on browser
        return {
            city: CITY_DEFAULT,
            department: DEPARMENT_DEFAULT
        };
    }
    updateUserPosition() {
        return this.geolocation.getCurrentPosition().then((resp) => {
            if (this.currentUser) {
                this.currentUser.lat = resp.coords.latitude;
                this.currentUser.long = resp.coords.longitude;
            }
        });
    }
    updateUserPositionWithUser(user) {
        return this.geolocation.getCurrentPosition().then((resp) => {
            if (this.currentUser) {
                this.currentUser.lat = resp.coords.latitude;
                this.currentUser.long = resp.coords.longitude;
                user.lat = this.currentUser.lat;
                user.long = this.currentUser.long;
            }
        });
    }
    setLocationProvided(provided: boolean) {
        this.currentUser.locationProvided = provided;
        return this.afs.doc<User>('customers/' + this.authUser.uid).update({
            locationProvided: provided,
        });
    }
    setGuestLocation(city: string, department: string) {
        this.guestLocation = {
            city,
            department
        };
    }
    isLocationChecked(): boolean {
        if (!this.locationChecked) {
            this.locationChecked = true;
            return false;
        }
        return true;
    }
    /**
     * Check firebase code
     * @param code 
     * @returns 
     */
    public async enterVerificationCode(code) {
        return new Promise<any>((resolve, reject) => {
            this.confirmationResult.confirm(code).then(async (result) => {
                resolve(result.user);
            }).catch((error) => {
                reject(error.message);
            });
        });
    }
}