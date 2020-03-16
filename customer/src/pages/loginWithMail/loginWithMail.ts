import { FormBuilder, FormGroup, FormControl, Validators, AbstractControl } from '@angular/forms';
import { Component } from '@angular/core';
import { NavController, MenuController } from 'ionic-angular';
import { UserProvider } from "../../providers/user/user";
import { LoadingProvider } from "../../providers/loading/loading";
import { LoginPage } from "../login/login";
import { RegisterPage } from "../register/register";
import { SettingsProvider } from '../../providers/settings/settings';
import { forgotPasswordPage } from '../forgotPassword/forgotPassword';
import { SwalProvider } from '../../providers/swal/swal';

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

  constructor(public nav: NavController, public userProvider: UserProvider,
              public loadingProvider: LoadingProvider, private menuCtrl: MenuController, public formBuilder : FormBuilder,
              public settingsProvider: SettingsProvider, private swalProvider: SwalProvider) {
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
    this.nav.push(forgotPasswordPage);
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
      this.swalProvider.showInfo(error, 'error');
    }
    if(this.settingsProvider.getServerStatus()){
      this.loadingProvider.present('Ingresando...');
      this.userProvider.login(this.email, this.password).subscribe(authData => {
        this.loadingProvider.dismiss();
      }, error => {
        this.loadingProvider.dismiss();
        this.swalProvider.showInfo(
          "El correo electrónico y la contraseña que ingresaste no coinciden con nuestros registros. Por favor, revisa e inténtalo de nuevo.", 
          'error'
        );
      });
    }else{
      this.databaseError();
    }
  }

  databaseError(){    
    this.swalProvider.showInfo('Error al conectarse con la base de datos. Intente mas tarde.', 'error');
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
