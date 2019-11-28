import { Injectable } from '@angular/core';
import { AngularFireAuth } from 'angularfire2/auth';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { User } from "../../models/user";
import { DEFAULT_AVATAR } from "../constants";
import { CartProvider } from '../cart/cart';
import { OrderProvider } from "../order/order";
import { BookingProvider } from "../booking/booking";
import { TakeAwayOpeningProvider } from "../takeAway/takeAway";
import { OfferCuponProvider } from "../offerCupon/offerCupon";
import { PaymentProvider } from "../payment/payment";
import { NotificationUserProvider } from '../notificationUser/notificationUser';
import { NewCategoryProvider } from "../newCategory/newCategory";
import { NotificationProvider } from "../notification/notification";
import Swal from 'sweetalert2'
import * as firebase from 'firebase/app';
import 'rxjs/add/operator/take';
import { Events } from 'ionic-angular';
import { LogProvider } from '../log/log';
import { GeneralProvider } from '../API/general/general';
import { Observable } from 'rxjs';
import { TableProvider } from '../table/table';

/*
 Generated class for the UserProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
export enum ViewTypes {
  BOOKING, SCHEDULE_DISH, EAT_IN_RESTAURANT, TAKE_AWAY
}
@Injectable()
export class UserProvider {
  private userCollection: AngularFirestoreCollection<User>;
  private authUser: firebase.User;
  public currentUser: User;
  private loggedIn:boolean;
  public hasTakeAwayOpened: boolean;
  public takeAway: boolean;
  public navigation: ViewTypes;

  users: Observable<User[]>;

  constructor(public afAuth: AngularFireAuth, public afs: AngularFirestore, public cartProvider: CartProvider,
              public orderProvider: OrderProvider, public bookingProvider: BookingProvider,
              public tableProvider: TableProvider, public notificationProvider: NotificationProvider, public notificationUserProvider: NotificationUserProvider,
              public newCategoryProvider: NewCategoryProvider, public offerCuponProvider: OfferCuponProvider,
              public takeAwayProvider: TakeAwayOpeningProvider, public paymentProvider: PaymentProvider, public events: Events,
              public logProvider: LogProvider, public generalProvider: GeneralProvider) {
    this.userCollection = this.afs.collection<User>('customers');
    this.users = this.userCollection.valueChanges();
  }

  setNavigation(ViewTypes){
    this.navigation = ViewTypes;
  }

  getNavigation(){
    return this.navigation;
  }
  // login by email and pw
  login(email, password) {
    return Observable.create(observer => {
      this.afAuth.auth.signInWithEmailAndPassword(email, password).then(authData => {
        observer.next();
      }).catch(error => {
        this.generalProvider.getServerIncremental().then(time =>{
          this.logProvider.addError({
            error:error,
            date: time,
            userId:this.getCurrentUser().id,
            page:"UserProvider",
            function:"login L67",
            module:"mobileApp"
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
    });
  }
  isLoggedIn(){
    return this.loggedIn;
  }

  setLoggedIn(){
    this.loggedIn = true;
  }

  isEmailUsed(email){
    return this.afAuth.auth.fetchSignInMethodsForEmail(email);
  }

  forgotPassword(email: any){
    return this.afAuth.auth.sendPasswordResetEmail(email);
  }

  logout() {
    this.currentUser = null;
    this.destroyProviders();
    this.loggedIn = false;
    return this.afAuth.auth.signOut();
  }

  getCurrentUser(){
    return this.currentUser;
  }

  setCurrentUser(user: User){
    this.currentUser = user;
  }

  removeFirstLogin(){
    this.currentUser.firstLogin = false;
    this.update(this.currentUser);
  }

  // register user
  register(name, phone, email, password) {
    return Observable.create(observer => {
      this.afAuth.auth.createUserWithEmailAndPassword(email, password).then(authData => {
        this.add(authData.uid, {
          email: authData.email,
          name: name,
          phone: phone,
          photoUrl: DEFAULT_AVATAR,
          firstLogin: true,
          favorites: [],
          offerCupons: [],
          notificationsEnabled : true,
          mailSubscriptionEnabled : false,
          emailVerified: false,
          testingUser:false,
          bookingAmount:0,
          bookingNotAssisted:0,
        });

        authData.sendEmailVerification().then(function() {
          Swal({
            type: 'success',
            title: 'Cuenta Creada',
            text: 'Revisa tu dirección de correo para validar tu cuenta Menoo',
            showConfirmButton: false,
            timer: 1200
          });
        }).catch(function(error) {
          this.generalProvider.getServerIncremental().then(time =>{
            this.logProvider.addError({
              error:error,
              date: time,
              userId:this.getCurrentUser().id,
              page:"UserProvider",
              function:"register L162",
              module:"mobileApp"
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
        observer.next();

      }).catch(error => {
        this.generalProvider.getServerIncremental().then(time =>{
          this.logProvider.addError({
            error:error,
            date: time,
            userId:this.getCurrentUser().id,
            page:"UserProvider",
            function:"register L193",
            module:"mobileApp"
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
    });
  }

  isMailVerified(){
    this.authUser.reload();

    return this.authUser.emailVerified;
  }


  add(uid: string, user: User) {
    return this.afs.doc<User>('customers/' + uid).set(user);
  }

  update(user: User) {
    this.currentUser = user;
    return this.afs.doc<User>('customers/' + this.authUser.uid).update(user);
  }

  updateCurrentSession(user) {
    this.currentUser = user;
    return this.afs.doc<User>('customers/' + this.authUser.uid).update({
      currentSession:user.currentSession,
    });
  }

  addBooking() {
    const documentReference = this.afs.doc<User>('customers/' + this.authUser.uid);
    // running the transaction
    return firebase.firestore().runTransaction(t => {
      return t.get(documentReference.ref)
        .then(doc => {
          let user = doc.data();
          if( user.bookingAmount){
            user.bookingAmount++;
          }else{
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
          if( user.bookingNotAssisted){
            user.bookingNotAssistedt++;
          }else{
            user.bookingNotAssisted = 1;
          }
          user.bookingShowUpPercent =  100 -(user.bookingNotAssisted * 100 /user.bookingAmount);

          t.update(documentReference.ref, {
            updatedAt: Date.now(),
            bookingNotAssisted: user.bookingNotAssisted,
            bookingShowUpPercent: user.bookingShowUpPercent,
          });
        });
    });
  }

  updateTableOpened(user:User){
    return this.afs.doc<User>('customers/' + this.authUser.uid).update({
      hasTableOpened:user.hasTableOpened,
    });
  }

  updateFavs(user: User) {
    this.currentUser = user;
    return this.afs.doc<User>('customers/' + this.authUser.uid).update({
      favorites:user.favorites,
    });
  }

  updateOfferCupons(user: User) {
    this.currentUser = user;
    return this.afs.doc<User>('customers/' + this.authUser.uid).update({
      offerCupons:user.offerCupons,
    });
  }


  
  

  solveDebt(user: User) {
    return this.afs.doc<User>('customers/' + this.authUser.uid).update({
      morose:false,
      // debt:null,
    });
  }

  getCurrent() {
    return this.afs.doc<User>('customers/' + this.authUser.uid).valueChanges();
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

  destroyProviders(){
    this.cartProvider.clearCart();
    this.orderProvider.destroy();
    this.tableProvider.destroy();
    this.takeAwayProvider.destroy();
    this.paymentProvider.destroy();
    this.notificationProvider.destroy();
    this.bookingProvider.destroy();
  }

  registerCurrentSession(){
    return this.generalProvider.getServerIncremental().then(time => {
      this.currentUser.currentSession = time;
      console.log("Mi current session es",  this.currentUser.currentSession);
      this.updateCurrentSession(this.currentUser);
    });
  }


  logOutIfNewSession(){
    this.getCurrent().subscribe(user => {
      if(this.currentUser.currentSession != user.currentSession){
        console.log("Mi current session cambio y es?",  user.currentSession);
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

}).catch((error: any) => {
  this.generalProvider.getServerIncremental().then(time =>{
    this.logProvider.addError({
      error:error,
      date: time,
      userId:this.getCurrentUser().id,
      page:"UserProvider",
      function:"loginWithFacebook L390",
      module:"mobileApp"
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

      if (error.code == 'auth/account-exists-with-different-credential') {
       // Save Facebook credential.
       let facebookCred = error.credential;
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
}).catch(function(error) {
  // Handle Errors here.
  var errorCode = error.code;
  var errorMessage = error.message;
  this.generalProvider.getServerIncremental().then(time =>{
    this.logProvider.addError({
      error:error,
      date: time,
      userId:this.getCurrentUser().id,
      page:"UserProvider",
      function:"loginWithGoogle L447",
      module:"mobileApp"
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

  // create new user if not exist
  createUserIfNotExist(uid, user: User) {
    return this.afs.doc<User>('customers/' + uid).valueChanges().take(1).subscribe(snapshot => {
      // check if user does not exist
      if (!snapshot) {
        this.add(uid, user);
      }
    });
  }
  getUid(){
    return this.authUser.uid;
  }
  getCurrentTakeAway(){
    return this.afs.doc<User>('customers/' +this.authUser.uid).valueChanges().subscribe(snapshot =>{
      this.events.publish('takea', snapshot.didTakeAway);
    })
   }

   updateCustomerDebt(customer){
    let data = JSON.parse(JSON.stringify(customer.bookingDebt));
    return this.afs.doc<User>('customers/' + this.authUser.uid).update({
      bookingDebt: data,
    });
  }
}
