import { Injectable } from '@angular/core';
import { Observable } from 'rxjs/Observable';
import { AngularFireAuth } from 'angularfire2/auth';
import { AlertController, Events } from 'ionic-angular';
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
  private uid: string;
  private currentUser: User;
  users: Observable<User[]>;

  constructor(public afAuth: AngularFireAuth, public afs: AngularFirestore, public cartProvider: CartProvider,
              public orderProvider: OrderProvider, public bookingProvider: BookingProvider,
              public tableProvider: TableProvider, public notificationProvider: NotificationProvider, public notificationUserProvider: NotificationUserProvider,
              public newCategoryProvider: NewCategoryProvider, public alertController: AlertController, public offerCuponProvider: OfferCuponProvider,
              public takeAwayProvider: TakeAwayOpeningProvider, public paymentProvider: PaymentProvider,public events: Events) {
    this.userCollection = this.afs.collection<User>('customers');
    this.users = this.userCollection.valueChanges();

    this.events.subscribe('createPhoneNumberLogIn', res => {
      
      this.add(this.uid, res).then(result => {
        
        console.log("agregue result", result);
        this.events.publish('loggedIn');
      });
    });
  }

  // login by email and pw
  login(phoneNumber, appVerifier) {
    const phoneNumberString = "+" + phoneNumber;
    
      firebase.auth().signInWithPhoneNumber(phoneNumberString, appVerifier)
      .then( confirmationResult => {
        // SMS sent. Prompt user to type the code from the message, then sign the
        // user in with confirmationResult.confirm(code).
        let prompt = this.alertController.create({
        title: 'Enter the Confirmation code',
        inputs: [{ name: 'confirmationCode', placeholder: 'Confirmation Code' }],
        buttons: [
          { text: 'Cancel',
            handler: data => { console.log('Cancel clicked'); }
          },
          { text: 'Send',
            handler: data => {
              confirmationResult.confirm(data.confirmationCode)
              .then(result => {
                
                console.log('am I here with result', result);
                this.uid = result.user.uid;
                this.authUser = result.user;
                setTimeout(() => {
                  this.getCurrentWithId(result.user.uid).take(1).subscribe( res => {
                    console.log('am I here', res);
                    setTimeout(() => {
                      if(!res){
                        console.log("Am I inside here", res);
                        let user =  {
                          phone: phoneNumber,
                          firstLogin: true,
                          emailVerified: true
                        };
                        this.events.publish('createPhoneNumberLogIn',user);
                      }else{
                        this.setCurrentUser(res);
                        this.events.publish('loggedIn');
                      }       
                     }, 500);
                    
                  });
                 }, 500);
                
                // ...
              }).catch(function (error) {
                // User couldn't sign in (bad verification code?)
                // ...
              });
            }
          }
        ]
      });
      prompt.present();
    })
    .catch(function (error) {
      console.error("SMS not sent", error);
    });
  }


  isEmailUsed(email){
    return this.afAuth.auth.fetchSignInMethodsForEmail(email);
  }

  forgotPassword(email: any){
    return this.afAuth.auth.sendPasswordResetEmail(email);
  }

  logout() {
    this.destroyProviders();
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
 loginWithPhone(phoneNumberString, appVerifier){
  

  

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
    console.log("me estoy registrando bitchhh", uid);
    console.log("me estoy registrando bitchhh", user);
    return this.afs.doc('customers/' + uid).ref.set(user);
  }

  update(user: User) {
    this.currentUser = user;
    return this.afs.doc<User>('customers/' + this.authUser.uid).set(user);
  }


  getCurrentWithId(id){
    return this.afs.doc<User>('customers/' + id).valueChanges();
  }

  getCurrent() {
    return this.afs.doc<User>('customers/' + this.authUser.uid).valueChanges();
  }

  // init other service providers with userId
  initProviders(authData: firebase.User) {
    // set current user

    this.authUser = authData;
    console.log("mi auth data", authData);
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
    debugger;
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
