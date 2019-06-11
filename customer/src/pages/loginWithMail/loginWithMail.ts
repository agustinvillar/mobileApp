import { Component } from '@angular/core';
import { NavController, AlertController, MenuController, Events } from 'ionic-angular';
import { UserProvider } from "../../providers/user/user";
import { LoadingProvider } from "../../providers/loading/loading";
import { LoginPage } from "../login/login";
import { RegisterPage } from "../register/register";
import Swal from 'sweetalert2'
import firebase from 'firebase';
import { HomePage } from '../home/home';

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-loginWithMail',
  templateUrl: 'loginWithMail.html'
})
export class LoginWithMailPage {
  email: any;
  password: any;
  phone: string;
  public recaptchaVerifier:firebase.auth.RecaptchaVerifier;

  constructor(public nav: NavController, public userProvider: UserProvider, public alertCtrl: AlertController,
              public loadingProvider: LoadingProvider, private menuCtrl: MenuController,public events: Events) {
                this.menuCtrl.swipeEnable(false);
  }

  // go to register page
  register() {
    this.nav.setRoot(RegisterPage);
  }

  ionViewDidLoad() {
    this.recaptchaVerifier = new firebase.auth.RecaptchaVerifier('recaptcha-container');
  }

  loginPhone(){
    const appVerifier = this.recaptchaVerifier;
    
    this.userProvider.login(this.phone,appVerifier);
      
    this.events.subscribe('loggedIn', res => {
      this.nav.setRoot(HomePage);
      this.events.unsubscribe('loggedIn');
    });
    
  }
  
  forgotPassword(){

  }
  // login and go to home page
  login() {

    


    // if (!this.email || !this.password) {
    //   let alert = this.alertCtrl.create({
    //     message: 'Ingresa tu email y contraseña',
    //     buttons: ['OK']
    //   });
    //   return alert.present();
    // }

    // this.loadingProvider.present('Ingresando...');

    // this.userProvider.login(this.email, this.password).subscribe(authData => {
    //   console.log("estoy entrando todo bien")
    //   this.loadingProvider.dismiss();
    //   // this.nav.setRoot(HomePage);
    // }, error => {
    //   this.loadingProvider.dismiss();
    //   let alert = this.alertCtrl.create({
    //     message: "El correo electrónico y la contraseña que ingresaste no coinciden con nuestros registros. Por favor, revisa e inténtalo de nuevo.",
    //     buttons: ['OK']
    //   });
    //   alert.present();
    // });
  }

  // go to login page
  backToLogin() {
    this.nav.setRoot(LoginPage);
  }

  // login with facebook
  loginWithFacebook() {
    this.userProvider.loginWithFacebook();
  }

  // login with google
  loginWithGoogle() {
    this.userProvider.loginWithGoogle();
  }
}
