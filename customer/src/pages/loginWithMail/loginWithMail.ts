import { FormBuilder, FormGroup, FormControl, Validators, AbstractControl } from '@angular/forms';
import { Component } from '@angular/core';
import { NavController, AlertController, MenuController, ModalController } from 'ionic-angular';
import { UserProvider } from "../../providers/user/user";
import { LoadingProvider } from "../../providers/loading/loading";
import { LoginPage } from "../login/login";
import { RegisterPage } from "../register/register";
import Swal from 'sweetalert2'
import { HomePage } from '../home/home';
import { SettingsProvider } from '../../providers/settings/settings';
import { LogProvider } from '../../providers/log/log';
import { GeneralProvider } from '../../providers/API/general/general';
import { ModalforgotpasswordPage } from '../modalforgotpassword/modalforgotpassword';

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
  loginForm : FormGroup;

  constructor(public nav: NavController, public userProvider: UserProvider, public alertCtrl: AlertController,
              public loadingProvider: LoadingProvider, private menuCtrl: MenuController, public formBuilder : FormBuilder,
              public settingsProvider: SettingsProvider, public logProvider: LogProvider,
              public generalProvider: GeneralProvider, public modalCtrl: ModalController) {
                this.menuCtrl.swipeEnable(false);
                let emailRexExp : RegExp = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
                this.loginForm = formBuilder.group({
                  'email' : new FormControl('', Validators.compose([Validators.required, Validators.pattern(emailRexExp)])),
                  'password' : new FormControl('', Validators.required)
                });
  }

  isControlOk(name : string, typeError : string){
    let frmControl: AbstractControl = this.loginForm.get(name);
    return !frmControl.hasError(typeError);
  }
  wasTouched(name : string){
    let frmControl: AbstractControl = this.loginForm.get(name);
    return frmControl.touched;
  }
  // go to register page
  register() {
    this.nav.push(RegisterPage);
  }
  forgotPassword(){
    let modal = this.modalCtrl.create(ModalforgotpasswordPage);
    modal.present();
  }
  validateForm(){
    let controls = this.loginForm.controls;
    if(this.loginForm.valid){
      this.email = controls.email.value;
      this.password = controls.password.value;
    }else if(!controls.email.valid){
      throw "El correo electrónico no es válido";
    }else if(!controls.password.valid){
      throw "Ingrese su contraseña";
    }
  }
  // login and go to home page
  login() {
    try {
      this.validateForm();
    } catch (error) {
      let alert = this.alertCtrl.create({
        message: error,
        buttons: ['OK']
      });
      return alert.present();
    }
    if(this.settingsProvider.getServerStatus()){
      this.loadingProvider.present('Ingresando...');
      this.userProvider.login(this.email, this.password).subscribe(authData => {
        this.loadingProvider.dismiss();
      }, error => {
        this.loadingProvider.dismiss();
        let alert = this.alertCtrl.create({
          message: "El correo electrónico y la contraseña que ingresaste no coinciden con nuestros registros. Por favor, revisa e inténtalo de nuevo.",
          buttons: ['OK']
        });
        alert.present();
      });
    }else{
      this.databaseError();
    }
  }

  databaseError(){
    Swal({
      type: 'info',
      title: 'Problema con Base de Datos',
      html: 'Error al conectarse con la base de datos. Intente mas tarde.' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn3 = document.getElementById("btnGiveOptionsAccept");
    btn3.addEventListener("click", (e: Event) => {
      Swal.close();
    });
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
