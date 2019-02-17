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
//import { TableMovementsProvider } from "../tableMovements/tableMovements";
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

  constructor(public afAuth: AngularFireAuth, public afs: AngularFirestore, public cartProvider: CartProvider,
              public orderProvider: OrderProvider, public bookingProvider: BookingProvider,
              public tableProvider: TableProvider, public notificationProvider: NotificationProvider,
              public newCategoryProvider: NewCategoryProvider, public alertController: AlertController, public offerCuponProvider: OfferCuponProvider,
              public takeAwayProvider: TakeAwayOpeningProvider) {
    this.userCollection = this.afs.collection<User>('admins');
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
      this.afAuth.auth.createUserWithEmailAndPassword(email, password).then(authData => {
        this.add(authData.uid, {
          id: authData.uid,
          email: authData.email,
          name: name,
          phone: phone,
          photoUrl: DEFAULT_AVATAR,
          firstLogin: true,
          favorites: [],
          offerCupons: [],
          notificationsEnabled : true,
          mailSubscriptionEnabled : false,
          emailVerified: false
        });

        authData.sendEmailVerification().then(function() {
          console.log('email enviado');
          Swal({
            type: 'success',
            title: 'Cuenta Creada',
            text: 'Revisa tu dirección de correo para validar tu cuenta Morfi',
            showConfirmButton: false,
            timer: 1200
          });
        }).catch(function(error) {
        });
        observer.next();

      }).catch(error => {
        observer.error(error);
      });
    });
  }

  isMailVerified(){
console.log('auth user ', this.authUser);
    this.authUser.reload();

    return this.authUser.emailVerified;
  }


  add(uid: string, user: User) {
    try{
      return this.afs.doc<User>('customers/' + uid).set(user);
    }catch(error) {
      console.log('Error al agregar customer!, ' + error.message);
    }

  }

  update(user: User) {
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
    //this.tableMovementsProvider.init(authData.uid);
    this.bookingProvider.init(authData.uid);
    this.notificationProvider.init(authData.uid);
  }




  // login with facebook
  loginWithFacebook() {
    return this.afAuth.auth.signInWithRedirect(new firebase.auth.FacebookAuthProvider()).then(function() {
  return firebase.auth().getRedirectResult();
}).then((result) =>  {
  // This gives you a Google Access Token.
  // You can use it to access the Google API.
  var token = result.credential.accessToken;
  // The signed-in user info.
  console.log('este es el resultado de oauth facebook ',result);
  console.log('oauth facebook usuario, ',result.user);
  console.log('oauth facebook user id, ',result.user.uid);
  console.log('oauth facebook user email, ',result.user.email);
  console.log('oauth facebook user displayName, ',result.user.displayName);
  console.log('oauth facebook user photoURL, ',result.user.photoURL);
  let userToSave = {
    id: result.user.uid,
    email: result.user.email,
    name: result.user.displayName,
    photoUrl: result.user.photoURL,
    firstLogin: true,
    favorites: [],
    offerCupons: [],
    notificationsEnabled : true,
    mailSubscriptionEnabled : false,
    emailVerified: true};
  console.log("Se va a guardar el usuario, ", userToSave);

  this.createUserIfNotExist(result.user.iud,userToSave);

}).catch((error: any) => {
      console.log("El error es, ", error.message);
      let alert = this.alertController.create({
        title: 'Error',
        subTitle: error,
        buttons: ['OK']
      });
      alert.present();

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
  this.createUserIfNotExist(result.user.uid, {
        email: result.user.email,
        name: result.user.displayName,
        photoUrl: result.user.photoURL,
        firstLogin: true,
        emailVerified:true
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
      console.log("El usuario es, ", snapshot);

      // check if user does not exist
      if (!snapshot) {
        console.log('no existe el customer, entonces lo creo, ', user);
          this.add(uid, user);
      }
    });
  }
}
