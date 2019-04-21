import { Component } from '@angular/core';
import { NavController, AlertController, LoadingController} from 'ionic-angular';
import { RegisterPage } from "../register/register";
import { LoginWithMailPage } from "../loginWithMail/loginWithMail";
import { UserProvider } from "../../providers/user/user";
import { LoadingProvider } from "../../providers/loading/loading";
import {Firebase} from '@ionic-native/firebase';

import * as firebase from 'firebase/app';

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
declare var window;

@Component({
  selector: 'page-login',
  templateUrl: 'login.html'
})
export class LoginPage {
  email: any;
  password: any;
  phone: any;
  verificationId = '';
    code = '';
    private uid: any ;
    showCodeInput = false;
    private isDisabled: boolean=false;

  constructor(public nav: NavController, public userProvider: UserProvider, public alertCtrl: AlertController,
              public loadingProvider: LoadingProvider, private fireBase: Firebase, private loading:LoadingController) {
  }

  // go to register page
  register() {
    this.nav.setRoot(RegisterPage);
  }


  // login and go to home page
  loginWithMail() {
    this.nav.setRoot(LoginWithMailPage);
  }

  // login with facebook
  loginWithFacebook() {
    this.userProvider.loginWithFacebook();
  }

  // login with google
  loginWithGoogle() {
    this.userProvider.loginWithGoogle();
  }

  signIn() {
//      firebase.auth().useDeviceLanguage();
//     window.recaptchaVerifier = new firebase.auth.RecaptchaVerifier('recaptcha-container', {
//       'size': 'invisible',
//       'callback': function(response) {
//         // reCAPTCHA solved, allow signInWithPhoneNumber.
//         console.log("Todo barbaro, captcha resuelto");
//       }
//     });

     let phoneNumber = "+1 650-555-3434";
//     console.log("se va a enviar un sms a ; " + phoneNumber);
// let appVerifier = window.recaptchaVerifier;
// firebase.auth().signInWithPhoneNumber(phoneNumber, appVerifier)
//     .then(function (confirmationResult) {
//       // SMS sent. Prompt user to type the code from the message, then sign the
//       // user in with confirmationResult.confirm(code).
//       console.log("sms enviado");
//       window.confirmationResult = confirmationResult;
//     }).catch(function (error) {
//       // Error; SMS not sent
//       console.log("sms no fue enviado!");
//       console.log("Error: ", error.message);
//       // ...
//     });


window.FirebasePlugin.verifyPhoneNumber(phoneNumber, 60, function (credential) {
  let verificationId = credential.verificationId;
  //This is STEP 2 — passing verification ID to verify Page
  console.log("el codigo verificador es : ", verificationId);
  }, (error) => {
    console.error(error.message);
  });

  }

  async PhoneLoginNative() {
    let phoneNumber = "+1 650-555-3434";
    console.log(phoneNumber)
    if (phoneNumber){
        const loader = this.loading.create({
            content: "Sending code",
            duration: 10000
        });
        loader.present()
        this.phone = phoneNumber;
        this.fireBase.verifyPhoneNumber(this.phone, 60)

            .then((credential) => {
                this.verificationId = credential.verificationId; /**  FOR ANDROID    **/
              //  this.verificationId = credential; /**  FOR IOS **/


                loader.dismissAll()
                this.isDisabled = true

               console.log("ESte es el codigo verificador !!! : ", this.verificationId);
                this.showCodeInput = true;
            }).catch((error) => {
              console.log("Error : ", error.message);
            loader.dismissAll()
            console.error(error)
        });
    }
}

 }

// import {Component, ViewChild} from '@angular/core';
// import {Alert, AlertController, IonicPage, LoadingController, NavController, Select} from 'ionic-angular';
// import { HomePage } from "../home/home";
// import {Firebase} from '@ionic-native/firebase';
// import {AngularFireAuth} from 'angularfire2/auth';
// import { UserProvider } from "../../providers/user/user";
// import * as firebase from "firebase";


// @Component({
//     selector: 'page-login',
//     templateUrl: 'login.html',
// })

// export class LoginPage {
//     verificationId = '';
//     code = '';
//     private uid: any ;
//     showCodeInput = false;
//     private isDisabled: boolean=false;

//     private phoneNumber: any;
//     private phone: string;
//     selectedCode= '+263'
//     @ViewChild('select1') select1: Select;

//     private countries: any =[
       
//         {
//             "country_code": "AR",
//             "country_name": "Argentina",
//             "dialling_code": "+54"
//         },
//         {
//             "country_code": "BO",
//             "country_name": "Bolivia",
//             "dialling_code": "+591"
//         },
//         {
//             "country_code": "CL",
//             "country_name": "Chile",
//             "dialling_code": "+56"
//         },
//         {
//             "country_code": "DO",
//             "country_name": "Dominican Republic",
//             "dialling_code": "+1"
//         },
//         {
//             "country_code": "EC",
//             "country_name": "Ecuador",
//             "dialling_code": "+593"
//         },
//         {
//             "country_code": "MX",
//             "country_name": "Mexico",
//             "dialling_code": "+52"
//         },
//         {
//             "country_code": "PY",
//             "country_name": "Paraguay",
//             "dialling_code": "+595"
//         },
//         {
//             "country_code": "PE",
//             "country_name": "Peru",
//             "dialling_code": "+51"
//         },
//         {
//             "country_code": "US",
//             "country_name": "United States",
//             "dialling_code": "+1"
//         },
//         {
//             "country_code": "UY",
//             "country_name": "Uruguay",
//             "dialling_code": "+598"
//         },
//         {
//             "country_code": "VE",
//             "country_name": "Venezuela",
//             "dialling_code": "+58"
//         }];


//     constructor(public navCtrl: NavController,
//                 private fireBase: Firebase,
//                 private  alertCtrl: AlertController,
//                 private afs: AngularFireAuth,
//                 public userProvider: UserProvider,

//                 private loading:LoadingController,
//     ) {


//     }



//     ViewDidLoad() {



//             this.afs.authState.subscribe(res => {

//                 if (res && res.uid ) {
//                     this.uid = res.uid;


//                     this.navCtrl.setRoot('HomePage',{
//                     });


//                 }else {
//                 }



//             })




//     }


//     async PhoneLoginNative() {
//         console.log(this.selectedCode+this.phoneNumber)
//         if (this.phoneNumber){
//             const loader = this.loading.create({
//                 content: "Enviando código...",
//                 duration: 5000
//             });
//             loader.present()
//             this.phone = this.selectedCode+this.phoneNumber;
//             this.fireBase.verifyPhoneNumber(this.phone, 60)

//                 .then((credential) => {
//                     console.log("La credential que devuelve es : ", credential);
//                     //this.verificationId = credential.verificationId; /**  FOR ANDROID    **/
//                    this.verificationId = credential; /**  FOR IOS **/


//                     loader.dismissAll()
//                     this.isDisabled = true


//                     this.showCodeInput = true;
//                 }).catch((error) => {
//                     console.log("El error que tira es: ", error.message);
//                 this.presentAlert(error);
//                 loader.dismissAll();
                
//             });
//         }
//         else this.presentAlert("Phone Number Cannot Be Empty")
//     }

//     async verify() {
//         if (this.code){
//             const loader = this.loading.create({
//                 content: "Verificando código..."
//             });
//             loader.present()
//             console.log("SE VA A COMPROBAR EL VERIID Y EL CODIGO : ", this.verificationId, this.code);
//             let signInCredential =  await firebase.auth.PhoneAuthProvider.credential(this.verificationId,this.code);
//             console.log("SE VA A LOGUEAR CON LA CREDENCIAL : ", signInCredential);
//             this.userProvider.loginWithPhone(signInCredential, this.phone).subscribe(authData => {
//                 console.log("luego del loginWithPone la data de auth que tira es ", authData);
//                  this.navCtrl.setRoot(HomePage);
//                  loader.dismiss();
//               }, error => {
//                 let alert = this.alertCtrl.create({
//                   message: "No se ha podido ingresar con el telefono. Vuelva a intentar o seleccione otro método.",
//                   buttons: ['OK']
//                 });
//                 alert.present();
//               });
//             }
//         else {
//             this.presentAlert("Ingrese un código válido.")
//         }
//     }

//     presentAlert(id) {
//         let alert: Alert = this.alertCtrl.create({
//             title: id,

//             buttons: ['Dismiss'],

//         });
//         alert.present();
//     }

//     alertResend() {
//         let alertt: Alert = this.alertCtrl.create({
//             title: 'Resend Code',

//             buttons: [{
//                 text: 'Cancel',
//                 role: 'cancel',

//             },
//                 {
//                     text:'Okay',handler: data =>{
//                     this.PhoneLoginNative()

//                 }
//                 }],

//         });
//         alertt.present();
//     }





//     goToLogin(uid){
//         console.log("TODO BIEN, me voy al home con el usuario : ", uid);
//         this.navCtrl.setRoot('HomePage',{
//             uid:uid,
//             phone:this.phoneNumber
//         });

//     }

//     resendCode(){
//         this.alertResend()
//     }
//     reEnter(){
//         //Refresh the page
//         this.navCtrl.setRoot(this.navCtrl.getActive().component);

//     }





// }
