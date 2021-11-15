import { Component } from '@angular/core';
import { NavController, Platform } from 'ionic-angular';
import { UserProvider } from "../../providers/user/user";
import { LoadingProvider } from "../../providers/loading/loading";
import { FormBuilder, Validators, FormControl, FormGroup, AbstractControl } from '@angular/forms';
import { LoginWithMailPage } from '../loginWithMail/loginWithMail';
import { AngularFireAuth } from 'angularfire2/auth';
import { passRegex, emailPattern, namePattern } from '../../providers/constants';
import { SwalProvider } from '../../providers/swal/swal';
import { LoginPage } from '../login/login';
import { GeneralProvider } from '../../providers/API/general/general';
import moment from 'moment';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { API_CREATE_USER_ERROR, EMAIL_ALREADY_EXISTS } from '../../providers/errors';
import { ERROR, SUCCESSFUL_REGISTER } from '../../providers/messages';
import firebase from 'firebase/app';


@Component({
  selector: 'page-register',
  templateUrl: 'register.html'
})
export class RegisterPage {
  email: any;
  password: any;
  confirmPassword: any;
  name: any;
  registerForm: FormGroup;

  phone: any;
  emailPhone: any;
  passwordPhone: any;
  registerFormPhone: FormGroup;

  showAppleLogin: boolean;

  /* True for Mail and False for Phone */
  loginChangeStatus: boolean = true;
  visible: boolean = true;
  emailView: boolean = true;
  phoneView: boolean = true;

  recaptchaVerifier:firebase.auth.RecaptchaVerifier;

  constructor(
    public nav: NavController, public userProvider: UserProvider, public loadingProvider: LoadingProvider,
    public afAuth: AngularFireAuth, private platform: Platform, public formBuilder: FormBuilder,
    private swalProvider: SwalProvider, private generalProvider: GeneralProvider, private analyticsProvider: AnalyticsProvider
  ) {
    this.showAppleLogin = this.platform.is('ios');  
      platform.registerBackButtonAction(()=>{
        nav.pop();
      })
    this.registerForm = formBuilder.group({
      'email': new FormControl('', Validators.compose([Validators.pattern(emailPattern), Validators.required])),
      'password': new FormControl('', Validators.compose([Validators.required, Validators.pattern(passRegex)])),
      'confirmPassword': new FormControl('', Validators.required),
      'name': new FormControl('', Validators.compose([Validators.required, Validators.minLength(2), Validators.maxLength(50), Validators.pattern(namePattern)]))
    });

    this.registerFormPhone = formBuilder.group({
      'phone': new FormControl('', Validators.required),
      'email': new FormControl('', Validators.compose([Validators.pattern(emailPattern), Validators.required])),
      'password': new FormControl('', Validators.compose([Validators.required, Validators.pattern(passRegex)])),
    });
  }

  async ionViewDidEnter() {
    this.platform.registerBackButtonAction(() => {
      this.nav.pop();
    })

    this.recaptchaVerifier = new firebase.auth.RecaptchaVerifier('recaptcha-container', {
      size: 'invisible',
      callback: (response) => {

      },
      'expired-callback': () => {
      }
    });
  }
  ionViewDidLoad() {
    this.recaptchaVerifier = new firebase.auth.RecaptchaVerifier('recaptcha-container', {
      size: 'invisible',
      callback: (response) => {

      },
      'expired-callback': () => {
      }
    });
  }

  isControlOk(name: string, typeError: string) {
    let frmControl: AbstractControl = this.registerForm.get(name);
    return !frmControl.hasError(typeError);
  }
  wasTouched(name: string) {
    let frmControl: AbstractControl = this.registerForm.get(name);
    return frmControl.touched;
  }

  isControlOkPhone(name: string, typeError: string) {
    let frmControl: AbstractControl = this.registerFormPhone.get(name);
    return !frmControl.hasError(typeError);
  }
  wasTouchedPhone(name: string) {
    let frmControl: AbstractControl = this.registerFormPhone.get(name);
    return frmControl.touched;
  }

  validateForm() {
    let controls: any = this.registerForm.controls;

    if (this.registerForm.valid) {
      this.name = controls.name.value;
      this.password = controls.password.value;
      this.confirmPassword = controls.confirmPassword.value;
      this.email = controls.email.value;

      if (this.password != this.confirmPassword) {
        throw "Las contraseñas no coinciden";
      }
    }
    else if (!controls.name.valid) {
      if (controls.name.errors.required) throw "El nombre no puede ser vacío";
      else throw "El nombre no es válido";
    }
    else if (!controls.email.valid) {
      if (controls.email.errors.required) throw "El email no puede ser vacío";
      else throw "El correo electrónico no es válido";
    }
    else if (!controls.password.valid) {
      if (controls.password.errors.pattern)
        throw "La contraseña debe tener un largo de 6 a 18 caracteres, al menos una mayúscula y una minúscula";
      if (controls.password.errors.required)
        throw "Ingrese una contraseña";
    }
    else if (!controls.confirmPassword.valid) {
      throw 'Ingrese su constraseña nuevamente';
    }
  }

  validateFormPhone() {
    let controls: any = this.registerFormPhone.controls;

    if (this.registerFormPhone.valid) {
      this.phone = controls.phone.value;
      this.passwordPhone = controls.password.value;
      this.emailPhone = controls.email.value;
    }
    else if (!controls.password.valid) {
      if (controls.password.errors.pattern)
        throw "La contraseña debe tener un largo de 6 a 18 caracteres, al menos una mayúscula y una minúscula";
      if (controls.password.errors.required)
        throw "Ingrese una contraseña";
    }
    else if (!controls.emailPhone.valid) {
      if (controls.emailPhone.errors.required) throw "El email no puede ser vacío";
      else throw "El correo electrónico no es válido";
    }
  }

  // register and go to home page
  register() {
    if (this.loginChangeStatus) {
      console.log('registro', this.registerForm.value)
      try {
        this.validateForm();
      } catch (error) {
        this.analyticsProvider.logEvent('err_register', 'REGISTER');
        this.swalProvider.showInfo(error, 'error');
        return;
      }
  
      this.loadingProvider.present('Cargando...');
      this.userProvider.isRegistering = true;
      this.userProvider.registerDotNet(this.name, this.email, this.password).then(token => {
        this.afAuth.auth.signInWithEmailAndPassword(this.email, this.password).then(authData => {
          this.loadingProvider.dismiss();
          // this.swalProvider.showInfo('Cuenta creada. Revisa tu dirección de correo para validar tu cuenta Menoo', 'success');
          // authData.sendEmailVerification();
          this.swalProvider.showInfo(SUCCESSFUL_REGISTER, 'success');
          let sub = this.userProvider.getUserById(authData.user.uid).subscribe(user => {
            sub.unsubscribe();
            user.id = authData.user.uid;
            user.lastVerificationMailSended = moment(
              this.generalProvider.serverTime, 
              'YYYY-MM-DD HH:mm'
            ).toString();
            this.userProvider.updateFromId(user);
          });
          this.nav.push(LoginPage);
        }).catch(error => {
          console.error(error);
          this.analyticsProvider.logEvent('err_signInWithEmailAndPassword', 'REGISTER');
          this.userProvider.isRegistering = false;
          this.loadingProvider.dismiss();
          this.swalProvider.showInfo(error.error.Message || ERROR, 'error');
        });
      }).catch(error => {
        console.error(error);
        this.analyticsProvider.logEvent('err_registerToAPI', 'REGISTER');
        this.userProvider.isRegistering = false;
        this.loadingProvider.dismiss();
        this.swalProvider.showInfo(
           error.error.Message == API_CREATE_USER_ERROR ? EMAIL_ALREADY_EXISTS : error.error.Message
           || ERROR
           , 'error');
      });
    }else{
      console.log('registro', this.registerFormPhone.value)
      try {
        this.validateFormPhone();
      } catch (error) {
        this.analyticsProvider.logEvent('err_register', 'REGISTER');
        this.swalProvider.showInfo(error, 'error');
        return;
      }
  
      this.loadingProvider.present('Cargando...');
      this.userProvider.isRegistering = true;
      this.userProvider.registerDotNetPhone(this.phone, this.emailPhone,this.passwordPhone).then(token => {
        console.log(token);
        this.afAuth.auth.signInWithPhoneNumber(this.phone, this.recaptchaVerifier).then(authData => {
          this.loadingProvider.dismiss();
          // this.swalProvider.showInfo('Cuenta creada. Revisa tu dirección de correo para validar tu cuenta Menoo', 'success');
          // authData.sendEmailVerification();
          this.swalProvider.showInfo(SUCCESSFUL_REGISTER, 'success');
          let sub = this.userProvider.getUserById(authData.verificationId).subscribe(user => {
            sub.unsubscribe();
            user.id = authData.verificationId;
            user.lastVerificationMailSended = moment(
              this.generalProvider.serverTime, 
              'YYYY-MM-DD HH:mm'
            ).toString();
            this.userProvider.updateFromId(user);
          });
          this.nav.push(LoginPage);
        }).catch(error => {
          console.error(error);
          this.analyticsProvider.logEvent('err_signInWithEmailAndPassword', 'REGISTER');
          this.userProvider.isRegistering = false;
          this.loadingProvider.dismiss();
          this.swalProvider.showInfo(error.error.Message || ERROR, 'error');
        });
      }).catch(error => {
        console.error(error);
        this.analyticsProvider.logEvent('err_registerToAPI', 'REGISTER');
        this.userProvider.isRegistering = false;
        this.loadingProvider.dismiss();
        this.swalProvider.showInfo(
           error.error.Message == API_CREATE_USER_ERROR ? EMAIL_ALREADY_EXISTS : error.error.Message
           || ERROR
           , 'error');
      });
    } 
  }

  // go to login page
  login() {
    this.nav.push(LoginWithMailPage);
  }

  loginChange(){
    this.loginChangeStatus = !this.loginChangeStatus;
  }

  loginWithMail() {
    this.nav.push(LoginWithMailPage);
  }

  loginWithFacebook() {
    this.userProvider.loginWithFacebook();
  }

  loginWithGoogle() {
    this.userProvider.loginWithGoogle();
  }

  loginWithApple() {
    this.userProvider.loginWithApple();
  }

  advanceMail(){
    this.visible = !this.visible;
    this.emailView = !this.emailView;
  }

  advancePhone(){
    this.visible = !this.visible;
    this.phoneView = !this.phoneView;
  }

  validateRegisterEmail(){
    let controls = this.registerForm.controls;
    if(this.registerForm.valid){
      this.email = controls.email.value;
    }else if(!controls.email.valid){
      throw "El correo electrónico no es válido";
    }
  }

  disableRegisterMail() {
    try {
      this.validateRegisterEmail();
      return false;
    } catch(e) {
      return true;
    }
  }

  validateRegisterPhone(){
    let controls = this.registerFormPhone.controls;
    if(this.registerFormPhone.valid){
      this.phone = controls.phone.value;
    }else if(!controls.phone.valid){
      throw "El correo electrónico no es válido";
    }
  }

  disableRegisterPhone() {
    try {
      this.validateRegisterPhone();
      return false;
    } catch(e) {
      return true;
    }
  }

}
