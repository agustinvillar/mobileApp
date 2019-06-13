import { Component } from '@angular/core';
import { NavController, AlertController,MenuController, Menu } from 'ionic-angular';
import { RegisterPage } from "../register/register";
import { LoginWithMailPage } from "../loginWithMail/loginWithMail";
import { UserProvider } from "../../providers/user/user";
import { LoadingProvider } from "../../providers/loading/loading";
import firebase from 'firebase';
declare var window;

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-login',
  templateUrl: 'login.html'
})
export class LoginPage {
  password: any;
  phone: string;
  public recaptchaVerifier:firebase.auth.RecaptchaVerifier;

  constructor(public nav: NavController, public userProvider: UserProvider, public alertCtrl: AlertController,
              public loadingProvider: LoadingProvider, private menuCtrl: MenuController,public alertController: AlertController) {
                this.menuCtrl.swipeEnable(false);
  }

  // go to register page
  ionViewDidLoad() {
    this.recaptchaVerifier = new firebase.auth.RecaptchaVerifier('recaptcha-container');
  }

  loginPhone(){
    let appVerifier = this.recaptchaVerifier;
    
    this.userProvider.login(this.phone,appVerifier);
    
    
  }


  loginWithPhone(){
    let tell= "+" + this.phone;
    (<any>window).FirebasePlugin.verifyPhoneNumber(tell, 60, function (credential) {
    let verificationId = credential.verificationId;
    //This is STEP 2 — passing verification ID to verify Page
    let prompt = this.alertController.create({
      title: 'Enter the Confirmation code',
      inputs: [{ name: 'confirmationCode', placeholder: 'Confirmation Code' }],
      buttons: [
        { text: 'Cancel',
          handler: data => { console.log('Cancel clicked'); }
        },
        { text: 'Send',
          handler: data => {
            console.log("mi data");
           this.userProvider.loginWithPhone(verificationId,data.confirmationCode);
          }
        }
      ]
    });
    prompt.present();
    
    }, (error) => {
    console.error(error);
    });





  }
    
}
