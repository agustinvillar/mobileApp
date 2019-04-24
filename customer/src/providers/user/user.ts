import { Injectable } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { AngularFireAuth } from 'angularfire2/auth';
import { AlertController } from 'ionic-angular';
import { AngularFirestore, AngularFirestoreCollection } from "angularfire2/firestore";
import { User } from "../../models/user";
import { DEFAULT_AVATAR } from "../constants";
import { CartProvider } from '../cart/cart';
import { OrderProvider } from "../order/order";
import { BookingProvider } from "../booking/booking";
import { TableProvider } from "../table/table";
import { TakeAwayOpeningProvider } from "../takeAway/takeAway";
import { OfferCuponProvider } from "../offerCupon/offerCupon";
import { PaymentProvider } from "../payment/payment";
//import { TableMovementsProvider } from "../tableMovements/tableMovements";
import { NotificationUserProvider } from '../notificationUser/notificationUser';
import { NewCategoryProvider } from "../newCategory/newCategory";
import { NotificationProvider } from "../notification/notification";
import Swal from 'sweetalert2'
declare let swal: any;

import * as firebase from 'firebase/app';
import 'rxjs/add/operator/take';

/*
 Generated class for the UserProvider provider.

 See https://angular.io/guide/dependency-injection for more info on providers
 and Angular DI.
 */
@Injectable()
export class UserProvider {
  private userCollection: AngularFirestoreCollection<User>;
  private authUser: firebase.User;
  private currentUser: User;
  users: Observable<User[]>;
  private name: any;
  private phoneNumber: any;

  constructor(public afAuth: AngularFireAuth, public afs: AngularFirestore, public cartProvider: CartProvider,
              public orderProvider: OrderProvider, public bookingProvider: BookingProvider,
              public tableProvider: TableProvider, public notificationProvider: NotificationProvider, public notificationUserProvider: NotificationUserProvider,
              public newCategoryProvider: NewCategoryProvider, public alertController: AlertController, public offerCuponProvider: OfferCuponProvider,
              public takeAwayProvider: TakeAwayOpeningProvider, public paymentProvider: PaymentProvider) {
    this.userCollection = this.afs.collection<User>('customers');
    this.users = this.userCollection.valueChanges();
  }

  // login by email and pw
  login(email, password) {
    return Observable.create(observer => {
      this.afAuth.auth.signInWithEmailAndPassword(email, password).then(authData => {
        observer.next();
      }).catch(error => {
        observer.error(error);
      });
    });
  }

  isEmailUsed(email){
    return this.afAuth.auth.fetchSignInMethodsForEmail(email);
  }

  forgotPassword(email: any){
    return this.afAuth.auth.sendPasswordResetEmail(email);
  }

  logout() {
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
      let userId = Guid.newGuid();
      this.afAuth.auth.createUserWithEmailAndPassword(email, password).
      then(authData => {
        authData.sendEmailVerification().then(function() {
          console.log('email enviado');
          Swal({
            type: 'success',
            title: 'Cuenta Creada',
            text: 'Revisa tu dirección de correo para validar tu cuenta Morfi',
            showConfirmButton: false,
            timer: 1200
          });
        });
        // then(x => {
        //   console.log('voy a guardar usuario');
        //   this.add(authData.uid, {
        //     email: authData.email,
        //     name: name,
        //     phone: phone,
        //     photoUrl: DEFAULT_AVATAR,
        //     firstLogin: true,
        //     favorites: [],
        //     offerCupons: [],
        //     notificationsEnabled : true,
        //     mailSubscriptionEnabled : false,
        //     emailVerified: false
        //   }).catch(error => {
        //     console.log('exploto el guardar usuario!!!!!!!!!!');
        //   })
        // }).
        // catch(function(error) {
        // });
      }).catch(error => {
        observer.error(error);
      });
    });
  }

  isMailVerified(){
console.log('auth user ', this.authUser);
    //this.authUser.reload();

    return this.authUser.emailVerified;
  }

  register2(name, phone, email, password){
    var user = null;
    this.phoneNumber = phone;
    this.name = name;
                    //nullify empty arguments
                    for (var i = 0; i < arguments.length; i++) {
                        arguments[i] = arguments[i] ? arguments[i] : null;
                    }
                    
                    return firebase.auth().createUserWithEmailAndPassword(email, password)
                        .then(user =>  {
                            user = firebase.auth().currentUser;
                            this.authUser = user;
                            user.sendEmailVerification();
                        })
                      .then(x =>{
                        this.updateCustomerValues();
                      })
                        .catch(function(error) {
                            console.log(error.message,7000);
                        });
  }


  add(uid: string, user: User) {
    // console.log("Esto es lo que recibe el add : ", uid, user);
    // let data = JSON.parse(JSON.stringify(user));
    // return this.afs.doc<User>('customers/' + this.authUser.uid).update(user)
    // .then(() => {
    //   console.log("todo bien");
    // })
    // .catch((error) => {
    //    console.log('Error updating user', error.message); // (document doe∫s not exists)
    //   this.afs.collection<User>('customers').doc(uid).set({user})
    // });
    // this.currentUser = user;
    // return this.afs.collection<User>('customers').add(user);
    return true;
  }

  updateCustomerValues(){
    console.log("Voy a actualizar el currentUser");
    let user = {email: this.authUser .email,
          name: this.name,
          phone: this.phoneNumber,
          photoUrl: DEFAULT_AVATAR,
          firstLogin: true,
          favorites: [],
          offerCupons: [],
          notificationsEnabled : true,
          mailSubscriptionEnabled : false,
          emailVerified: false}
          this.setCurrentUser(user);
          console.log("Y ahora el usuario es: ", user);
          return this.afs.doc<User>('customers/' + this.authUser.uid).set(user).
          catch(error => {
            return this.afs.doc<User>('customers/' + this.authUser.uid).update(user)
          })
  }

  updateProfile(displayName, photoURL, phone){
    console.log("voy a actualizar el usuario con el cel y demas...");
    console.log("El usuario auth es : ", this.authUser);
    console.log("El currentUser es : ", this.currentUser);
    this.authUser.updatePhoneNumber(phone);
    this.authUser.photoURL = photoURL;
    console.log("El usuario auth es : ", this.authUser);
    console.log("El currentUser es : ", this.currentUser);
    return this.afs.doc<User>('customers/' + this.authUser.uid).update(this.currentUser);
  }

  update(user: User) {
    this.currentUser = user;
    return this.afs.doc<User>('customers/' + this.authUser.uid).update(user);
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
    this.tableProvider.init(authData.uid);
    this.takeAwayProvider.init(authData.uid);
    this.paymentProvider.init(authData.uid);
    this.notificationUserProvider.init(authData.uid);
    //this.tableMovementsProvider.init(authData.uid);
    this.bookingProvider.init(authData.uid);
    this.notificationProvider.init(authData.uid);
    console.log("termino de inicializar providers");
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
  console.log('este es el resultado de oauth facebook ',result);
  this.createUserIfNotExist(result.user.id, {
        email: result.user.email,
        name: result.user.displayName,
        photoUrl: result.user.photoURL,
        firstLogin: true
      });

}).catch((error: any) => {
      console.log(error);
      // let alert = this.alertController.create({
      //   title: 'Error',
      //   subTitle: error,
      //   buttons: ['OK']
      // });
      // alert.present();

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
});
}
  //   signInWithPopup(new firebase.auth.GoogleAuthProvider()).then(result => {
  //
  //     this.createUserIfNotExist(result.user.uid, {
  //       email: result.user.email,
  //       name: result.user.displayName,
  //       photoUrl: result.user.photoURL,
  //       firstLogin: true
  //     });
  //   }).catch((error: any) => {
  //     console.log(error);
  //     let alert = this.alertController.create({
  //       title: 'Error',
  //       subTitle: error,
  //       buttons: ['OK']
  //     });
  //     console.log(error);
  //   });
  // }

  // create new user if not exist
  createUserIfNotExist(uid, user: User) {
    console.log('esta es la uid ', uid);
    console.log('este es el user ', user);
    return this.afs.doc<User>('customers/' + uid).valueChanges().take(1).subscribe(snapshot => {
      console.log(snapshot);
      // check if user does not exist
      if (!snapshot) {
        this.add(uid, user);
      }
    });
  }
}

class Guid {
  static newGuid() {
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
          var r = Math.random()*16|0, v = c == 'x' ? r : (r&0x3|0x8);
          return v.toString(16);
      });
  }
}