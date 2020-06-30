import { LoadingProvider } from './../loading/loading';
import { LogProvider } from './../log/log';
import { GeneralProvider } from './../API/general/general';
import { API_URL, DEPLOY_VERSION } from './../constants';
import { Injectable } from '@angular/core';
import { AngularFireAuth } from 'angularfire2/auth';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { User } from "../../models/user";
import { CartProvider } from '../cart/cart';
import { OrderProvider } from "../order/order";
import { BookingProvider } from "../booking/booking";
import { TakeAwayOpeningProvider } from "../takeAway/takeAway";
import { OfferCuponProvider } from "../offerCupon/offerCupon";
import { PaymentProvider } from "../payment/payment";
import { NotificationUserProvider } from '../notificationUser/notificationUser';
import { NewCategoryProvider } from "../newCategory/newCategory";
import { NotificationProvider } from "../notification/notification";
import * as firebase from 'firebase/app';
import 'rxjs/add/operator/take';
import { Events } from 'ionic-angular';
import { Observable, Subscription } from 'rxjs';
import { TableProvider } from '../table/table';
import { HttpHeaders, HttpClient } from '@angular/common/http';
import { Storage } from '@ionic/storage';
import { JsonWebToken } from '../../models/jwt';
import { ErrorLog } from '../../models/ErrorLog';
import { SwalProvider } from '../swal/swal';
import Swal from 'sweetalert2'
import { firebaseConfig } from '../../app/app.module';
import { Geolocation } from '@ionic-native/geolocation';
import { CommonCodeProvider } from '../commonCode/commonCode';
import { StoreProvider } from '../store/store';
import moment from 'moment';
import * as Enums from '../../providers/enums';


export enum ViewTypes {
  BOOKING, SCHEDULE_DISH, EAT_IN_RESTAURANT, TAKE_AWAY
}
@Injectable()
export class UserProvider {
  private userCollection: AngularFirestoreCollection<User>;
  private authUser: firebase.User;
  public currentUser: User;
  private loggedIn: boolean;
  public hasTakeAwayOpened: boolean;
  public takeAway: boolean;
  public navigation: ViewTypes;
  secondaryApp: firebase.app.App;

  users: Observable<User[]>;
  user: User;

  constructor(public afAuth: AngularFireAuth, public afs: AngularFirestore, public cartProvider: CartProvider,
    public orderProvider: OrderProvider, public bookingProvider: BookingProvider,
    public tableProvider: TableProvider, public notificationProvider: NotificationProvider, public notificationUserProvider: NotificationUserProvider,
    public newCategoryProvider: NewCategoryProvider, public offerCuponProvider: OfferCuponProvider,
    public takeAwayProvider: TakeAwayOpeningProvider, public paymentProvider: PaymentProvider, public events: Events, public generalProvider: GeneralProvider,
    public http: HttpClient, public storage: Storage, public logProvider: LogProvider,
    public swalProvider: SwalProvider, public loadingProvider: LoadingProvider, private geolocation: Geolocation,
    public commonCodeProvider: CommonCodeProvider, public storeProvider: StoreProvider) {
    this.userCollection = this.afs.collection<User>('customers');
    this.users = this.userCollection.valueChanges();
    this.secondaryApp = firebase.initializeApp(firebaseConfig, "Secondary");
    this.updateUserPosition();
    this.logoutDotNet();
    this.calculateDistanceEveryFiveMinutes();
  }

  setNavigation(ViewTypes) {
    this.navigation = ViewTypes;
  }

  logoutDotNet() {
    this.events.subscribe('LogoutDotNet', () => {
      this.swalProvider.showInfo('La sesión ha expirado', 'error');
      this.hideLoader();
      this.logout();
    });
  }

  calculateDistanceEveryFiveMinutes() {
    this.commonCodeProvider.setInterval(() => {
      this.updateUserPosition().then(res => {
        this.storeProvider.calculateDistance(this.currentUser);
      });
    }, 1000 * 60);
  }


  getNavigation() {
    return this.navigation;
  }
  // login by email and pw
  login(email, password) {
    return Observable.create(observer => {
      this.authenticateInDotNet(email, password).then(token => {
        this.afAuth.auth.signInWithEmailAndPassword(email, password).then(authData => {
          observer.next();
          /*if(!this.isMailVerified()){
            this.generalProvider.getServerTime().then(time=>{
              let now = moment(time, 'YYYY-MM-DD HH:mm');

              this.getUserById(authData.uid).subscribe(user =>{
                if(now.diff(user.lastVerificationMailSended, 'minutes') > 1){
                  Swal({
                    type: 'error',
                    title: 'Verificar mail',
                    html: '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed roundedButton">' + 'Volver' + '</button>' +
                      '<button id="btnResendMail" type="button" role="button" class="customSwalBtnGreen roundedButton">' + 'Reenviar mail' + '</button><br></div>',
                    showCancelButton: false,
                    showConfirmButton: false,
                  });
                  let btn = document.getElementById("btnResendMail");
                  btn.addEventListener("click", (e: Event) => {
                    Swal.close();
                    authData.sendEmailVerification();
                    Swal({
                      title: 'Mail reenviado. Revisa tu dirección de correo para validar tu cuenta Menoo!',
                      type: 'success',
                      timer: 3000,
                      showCloseButton: false,
                      showCancelButton: false,
                      showConfirmButton: false,
                    });
                  });
                }else{
                  this.swalProvider.showInfo('Su usuario no ha sido verificado, por favor revise su mail.', 'error');
                  this.logout();
                }
            })
          });
          }*/
        }).catch(e => {
          this.swalProvider.showInfo('Usuario o Contraseña incorrecto, verifique e intente nuevamente', 'error');
          this.hideLoader();
        });
      }).catch(e => {
        this.storage.remove('token');
        this.swalProvider.showInfo('Usuario o Contraseña incorrecto, verifique e intente nuevamente', 'error');
        this.hideLoader();
      });
    });
  }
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

  logout() {
    this.storage.remove('token');
    this.currentUser = null;
    this.destroyProviders();
    this.loggedIn = false;
    return this.afAuth.auth.signOut();
  }

  getCurrentUser() {
    return this.currentUser;
  }

  setCurrentUser(user: User) {
    this.currentUser = user;
    this.events.publish("userUpdated");
  }

  removeFirstLogin() {
    return this.afs.doc<User>('customers/' + this.authUser.uid).update({
      firstLogin: false,
    });
  }

  hideLoader() {
    this.loadingProvider.dismiss();
  }
  // register user
  registerDotNet(name, email, password) {
    const options = { headers: new HttpHeaders().append('Content-Type', 'application/json') };
    const url = API_URL + 'api/Login/CreateUser';
    const body = {
      "UserName": name,
      "Password": password,
      "Email": email,
      "UserType": 2,
    };
    return this.http.post<any>(url, body, options).toPromise();
  }

  isMailVerified() {
    this.authUser.reload();
    return this.authUser.emailVerified;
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
    this.updateUserDotNet(user);
    return this.afs.doc<User>('customers/' + user.id).update(user);
  }

  updateUserDotNet(user: User) {
    this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/Login/SetUser';
      const body = { UserName: user.name, Email: user.email, PhoneNumber: user.phone }
      const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) }
      this.http.put(url, body, options).subscribe();
    });
  }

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

  updateOfferCupons(user: User) {
    this.currentUser = user;
    return this.afs.doc<User>('customers/' + this.authUser.uid).update({
      offerCupons: user.offerCupons,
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

  getUserById(id) {
    return this.afs.doc<User>('customers/' + id).valueChanges();
  }

  // init other service providers with userId
  initProviders(authData: firebase.User) {
    // set current user

    this.authUser = authData;
    this.newCategoryProvider.init();
    this.offerCuponProvider.init();
    this.cartProvider.init(authData.uid);
    this.orderProvider.init(authData.uid);
    this.tableProvider.init(authData);
    this.takeAwayProvider.init(authData.uid);
    this.paymentProvider.init(authData.uid);
    this.notificationUserProvider.init(authData.uid);
    //this.tableMovementsProvider.init(authData.uid);
    this.bookingProvider.init(authData.uid);
    this.notificationProvider.init(authData.uid);
  }

  bookingChecks(pageName) {
    let bookings = this.bookingProvider.getBookings();
    this.bookingProvider.bookingCloseToNow = null;
    let store;
    if (bookings) {
      for (let booking of bookings) {
        if (booking.bookingState == Enums.bookingStatus.Aceptada) {
          let distanceCalulated = this.commonCodeProvider.distance(this.currentUser.lat, this.currentUser.long, booking.store.lat, booking.store.long);
          booking.store.distanceFromUser = Number(this.commonCodeProvider.financial(distanceCalulated));
          let now = this.generalProvider.getCalculatedTime();
          let bookDate = moment(booking.bookingDate, "YYYY-MM-DD HH:mm");
          let bookDateSubstracted = moment(booking.bookingDate).subtract(15, 'minutes').format("YYYY-MM-DD HH:mm");
          let bookDateAdded = moment(booking.bookingDate).add(30, 'minutes').format("YYYY-MM-DD HH:mm");
          if (now.isAfter(bookDateAdded)) {
            store = this.storeProvider.findStoreById(booking.store.id);
            this.storeProvider.cancelBookingTransaction(bookDate, booking.guestQuantity, store).then(res => {
              this.orderProvider.cancelBookingOrders(booking);
              this.bookingProvider.caduceBooking(booking.id);
              this.addNotAssistedBooking();
            });
          }
          booking.canCancel = bookDate.diff(now, 'minutes') > 60;
          if (now.isBefore(moment(bookDateSubstracted)) || now.isAfter(moment(bookDateAdded))) {
            booking.bookingDisabled = true;
          }
          else {
            booking.bookingDisabled = false;
            this.bookingProvider.bookingCloseToNow = booking;
            if (pageName != 'SelectBookingPage') this.events.publish("bookingIsClose", booking);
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
      let versions = { records: [] };
      if (doc && doc.versions && doc.versions.records && doc.versions.records.length > 0) {
        let lastInstalled = doc.versions.records[doc.versions.records.length - 1].version;
        if (DEPLOY_VERSION != lastInstalled) {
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
    }, err => {
    })
  }

  addVersion(versions) {
    versions.records.push({
      version: DEPLOY_VERSION,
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
      }).catch(err => {
        resolve(false);
      })
    });
  }

  logOutIfNewSession() {
    this.getCurrent().subscribe(user => {
      if (this.currentUser.currentSession != user.currentSession) {
        this.logout();
      }
    });
  }

  // login with facebook
  loginWithFacebook() {
    return this.afAuth.auth.signInWithRedirect(new firebase.auth.FacebookAuthProvider()).then(function() {
      return firebase.auth().getRedirectResult();
    }).then(function(result) {
      // This gives you a Google Access Token.
      // You can use it to access the Google API.
      var token = result.credential.accessToken;
      // The signed-in user info.
      this.createUserIfNotExist(result.user.id, {
        email: result.user.email,
        name: result.user.displayName,
        photoUrl: result.user.photoURL,
        firstLogin: true
      });

    }).catch(e => {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        userId: this.currentUser.email,
        page: "UserProvider",
        function: "loginWithFacebook L366",
        module: "mobileApp"
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);

      if (e.code == 'auth/account-exists-with-different-credential') {
        // Save Facebook credential.
        let facebookCred = e.credential;
        // If you already know there is an existing Google account.
        return this.afAuth.auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).then(result => {
          // Link Facebook credential to Google account.
          return result.user.linkWithCredential(facebookCred);
        });
      }
    });
  }

  // login with google
  loginWithGoogle() {
    return this.afAuth.auth.signInWithRedirect(new firebase.auth.GoogleAuthProvider()).then(function() {
      return firebase.auth().getRedirectResult();
    }).then(function(result) {
      // This gives you a Google Access Token.
      // You can use it to access the Google API.
      var token = result.credential.accessToken;
      // The signed-in user info.
      this.createUserIfNotExist(result.user.id, {
        email: result.user.email,
        name: result.user.displayName,
        photoUrl: result.user.photoURL,
        firstLogin: true
      });
      // ...
    }).catch(e => {
      // const error: ErrorLog = {
      //   error: JSON.stringify(e),
      //   userId: this.currentUser.email,
      //   page: "UserProvider",
      //   function: "loginWithGoogle L415",
      //   module: "mobileApp"
      // }
      // this.logProvider.addError(error)
      // this.logProvider.logErrors(error);
      // this.logProvider.sendErrorViaEmail(error);
    });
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
  getUid() {
    return this.authUser.uid;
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

  verifyEmailDotNet() {
    this.generalProvider.getJsonWebToken().then(token => {
      const url = API_URL + 'api/Login/VerifyEmail';
      const body = { Email: this.currentUser.email };
      const options = { headers: new HttpHeaders().append('Content-Type', 'application/json').append('Authorization', token) };
      return this.http.post(url, body, options).toPromise();
    });
  }

  authenticateInDotNet(email: string, password: string) {
    return new Promise<string>((resolve, reject) => {
      const options = { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) };
      const url = API_URL + 'api/Login/Authenticate';
      const body = { Email: email, Password: password };
      this.http.post<JsonWebToken>(url, body, options).subscribe(response => {
        this.storage.set('token', JSON.stringify(response));
        return resolve(response.AccessToken)
      }, error => {
        return reject(error);
      });
    });
  }

  removeCurrentFamilyFromUser() {
    return this.afs.doc<User>('customers/' + this.authUser.uid).update({
      currentFamilyOpened: "",
    });
  }

  updateUserPosition() {
    return this.geolocation.getCurrentPosition().then((resp) => {
      this.currentUser.lat = resp.coords.latitude;
      this.currentUser.long = resp.coords.longitude;
    });
  }
  updateUserPositionWithUser(user) {
    return this.geolocation.getCurrentPosition().then((resp) => {
      this.currentUser.lat = resp.coords.latitude;
      this.currentUser.long = resp.coords.longitude;
      user.lat = this.currentUser.lat;
      user.long = this.currentUser.long;
    });
  }
}
