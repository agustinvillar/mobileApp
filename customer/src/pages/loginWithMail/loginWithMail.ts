import { FormBuilder, FormGroup, FormControl, Validators, AbstractControl } from '@angular/forms';
import { Component } from '@angular/core';
import { NavController, MenuController, ModalController, Platform } from 'ionic-angular';
import { UserProvider } from "../../providers/user/user";
import { LoadingProvider } from "../../providers/loading/loading";
import { RegisterPage } from "../register/register";
import { SettingsProvider } from '../../providers/settings/settings';
import { forgotPasswordPage } from '../forgotPassword/forgotPassword';
import { SwalProvider } from '../../providers/swal/swal';
import { Subscription } from 'rxjs';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import firebase from 'firebase/app';
import 'firebase/auth';
import { LogEvents, Views, Locals } from '../../providers/enums';

import { ERROR_EMPTY_PASSWORD, ERROR_EMAIL_INVALID, ERROR_PHONE_INVALID, ERROR_NOT_NETWORK, ERROR_MAIL_LOGIN } from '../../providers/errors';
import { StorageProvider } from '../../providers/storage/storage';

@Component({
  selector: 'page-loginWithMail',
  templateUrl: 'loginWithMail.html'
})
export class LoginWithMailPage {
  email: any;
  password: any;
  loginForm: FormGroup;

  phone: any;
  passwordPhone: any;
  loginFormPhone: FormGroup;

  loginSubscription: Subscription;
  showAppleLogin: boolean;
  loginChangeStatus: boolean = true;
  phoneInvalid: boolean = false;

  phoneValid = true;

  recaptchaVerifier: firebase.auth.RecaptchaVerifier;
  capchat: boolean = false;

  /**
   * Define show button
   */
  public showGoogleButton: boolean = true;

  constructor(
    public storage: StorageProvider,
    public nav: NavController, public userProvider: UserProvider, private swalProvider: SwalProvider,
    public loadingProvider: LoadingProvider, private menuCtrl: MenuController, public formBuilder: FormBuilder,
    public settingsProvider: SettingsProvider, public modalCtrl: ModalController, public platform: Platform,
    private analyticsProvider: AnalyticsProvider
  ) {
    this.analyticsProvider.trackPage(Views.LOGIN_WHIT_MAIL);

    /**
    * Hide Button when platform is IOs 
    * */
    if (this.platform.is('ios')) {
      this.showGoogleButton = false;
    }

    this.menuCtrl.swipeEnable(false);
    this.showAppleLogin = this.platform.is('ios');
    platform.registerBackButtonAction(() => {
      nav.pop();
    })
    let emailRexExp: RegExp = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    this.loginForm = formBuilder.group({
      'email': new FormControl('', Validators.compose([Validators.required, Validators.pattern(emailRexExp)])),
      'password': new FormControl('', Validators.required)
    });

    this.loginFormPhone = formBuilder.group({
      'phone': new FormControl('', Validators.required),
      'password': new FormControl('', Validators.required)
    });
  }

  async ionViewDidEnter() {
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
    let frmControl: AbstractControl = this.loginForm.get(name);
    return !frmControl.hasError(typeError);
  }
  wasTouched(name: string) {
    let frmControl: AbstractControl = this.loginForm.get(name);
    return frmControl.touched;
  }

  isControlOkPhone(name: string, typeError: string) {
    let frmControl: AbstractControl = this.loginFormPhone.get(name);
    return !frmControl.hasError(typeError);
  }
  wasTouchedPhone(name: string) {
    let frmControl: AbstractControl = this.loginFormPhone.get(name);
    return frmControl.touched;
  }

  // go to register page
  register() {
    this.nav.push(RegisterPage);
  }
  forgotPassword() {
    this.nav.push(forgotPasswordPage);
  }
  validateForm() {
    let controls = this.loginForm.controls;
    if (this.loginForm.valid) {
      this.email = controls.email.value;
      this.password = controls.password.value;
    } else if (!controls.email.valid) {
      throw ERROR_EMAIL_INVALID;
    } else if (!controls.password.valid) {
      throw ERROR_EMPTY_PASSWORD;
    }
  }

  validateFormPhone() {
    let controls = this.loginFormPhone.controls;
    if (this.loginFormPhone.valid) {
      this.phone = controls.phone.value;
      this.passwordPhone = controls.password.value;
    } else if (!controls.phone.valid) {
      throw ERROR_PHONE_INVALID;
    } else if (!controls.password.valid) {
      throw ERROR_EMPTY_PASSWORD;
    }
  }
  // login and go to home page
  login() {
    try {
      this.validateForm();
      this.loadingProvider.present();
      this.userProvider.login(this.email, this.password).subscribe(() => {
        this.analyticsProvider.logEvent(LogEvents.CONTINUE_LOGIN);
        this.storage.clearItem(Locals.CREDIT_CARDS);
        this.storage.clearItem(Locals.CREDIT_CARDS_MP);
        this.storage.clearItem(Locals.CREDIT_CARDS_GEO);
      }, () => {
        this.loadingProvider.dismiss();
        this.swalProvider.showInfo(ERROR_MAIL_LOGIN, 'error');
      });
    }
    catch (error) {
      this.analyticsProvider.logEvent(LogEvents.ERROR_LOGIN_WITH_MAIL);
      this.swalProvider.showInfo(error, 'error');
    }
  }
  /**
   * Logun by number phone
   */
  loginPhone() {
    if (this.phoneValid) {
      try {
        this.validateFormPhone();
        this.loadingProvider.present();
        this.userProvider.loginPhone(this.phone, this.passwordPhone, this.recaptchaVerifier).
          subscribe(() => {
            this.analyticsProvider.logEvent(LogEvents.CONTINUE_LOGIN);
            this.storage.clearItem(Locals.CREDIT_CARDS);
            this.storage.clearItem(Locals.CREDIT_CARDS_MP);
            this.storage.clearItem(Locals.CREDIT_CARDS_GEO);
          }, () => {
            this.loadingProvider.dismiss();
            this.swalProvider.showInfo(ERROR_MAIL_LOGIN, 'error');
          });
      }
      catch (error) {
        this.analyticsProvider.logEvent(LogEvents.ERROR_LOGIN_WITH_MAIL);
        this.swalProvider.showInfo(error, 'error');
      }
    } else {
      this.phoneChange();
    }

  }

  loginChange() {
    this.loginChangeStatus = !this.loginChangeStatus;
    this.loginForm.reset();
    this.loginFormPhone.reset();
    this.phoneInvalid = false;
  }

  phoneChange() {
    this.phoneInvalid = !this.phoneInvalid;
  }

  disableLogin() {
    try {
      this.validateForm();
      return false;
    } catch (e) {
      return true;
    }
  }

  disableLoginPhone() {
    try {
      this.validateFormPhone();
      return false;
    } catch (e) {
      return true;
    }
  }

  databaseError() {
    this.swalProvider.showInfo(ERROR_NOT_NETWORK, 'error');
  }

  ionViewWillLeave() {
    if (this.loginSubscription) this.loginSubscription.unsubscribe();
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
}
