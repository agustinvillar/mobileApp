import { Component } from '@angular/core';
import { NavController, Platform } from 'ionic-angular';
import { UserProvider } from "../../providers/user/user";
import { LoadingProvider } from "../../providers/loading/loading";
import { FormBuilder, Validators, FormControl, FormGroup, AbstractControl } from '@angular/forms';
import { LoginWithMailPage } from '../loginWithMail/loginWithMail';
import { AngularFireAuth } from 'angularfire2/auth';
import { passRegex, emailPattern, namePattern } from '../../providers/constants';
import { SwalProvider } from '../../providers/swal/swal';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { API_CREATE_USER_ERROR, EMAIL_ALREADY_EXISTS, ERROR_EMAIL_INVALID, ERROR_EMPTY_EMAIL, ERROR_EMPTY_NAME, ERROR_EMPTY_PASSWORD, ERROR_EMPTY_PASSWORD_RENEW, ERROR_NAME_INVALID, ERROR_PASSWORD, ERROR_PHONE_INVALID, PASSWORD_NOT_MATCH } from '../../providers/errors';
import { ERROR } from '../../providers/messages';
import firebase from 'firebase/app';
import 'firebase/auth';
import { Locals, LogEvents, Views } from '../../providers/enums';
import { StorageProvider } from '../../providers/storage/storage';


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

    /**
     * Define show button
     */
    public showGoogleButton: boolean = true;

    recaptchaVerifier: firebase.auth.RecaptchaVerifier;
    constructor(
        public storage: StorageProvider,
        public nav: NavController,
        public userProvider: UserProvider,
        public loadingProvider: LoadingProvider,
        public afAuth: AngularFireAuth,
        private platform: Platform,
        public formBuilder: FormBuilder,
        private swalProvider: SwalProvider,
        private analyticsProvider: AnalyticsProvider
    ) {
        this.analyticsProvider.trackPage(Views.REGISTER);
        this.showAppleLogin = this.platform.is('ios');
        platform.registerBackButtonAction(() => {
            nav.pop();
        })

        /**
         * Hide Button when platform is IOs 
         * */
        if (this.platform.is('ios')) {
            this.showGoogleButton = false;
        }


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
            callback: (response) => { },
            'expired-callback': () => { }
        });
    }
    ionViewDidLoad() {
        this.recaptchaVerifier = new firebase.auth.RecaptchaVerifier('recaptcha-container', {
            size: 'invisible',
            callback: (response) => { },
            'expired-callback': () => { }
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
                throw PASSWORD_NOT_MATCH;
            }
        } else if (!controls.name.valid) {
            if (controls.name.errors.required) throw ERROR_EMPTY_NAME;
            else throw ERROR_NAME_INVALID;
        } else if (!controls.email.valid) {
            if (controls.email.errors.required) throw ERROR_EMPTY_EMAIL;
            else throw ERROR_EMAIL_INVALID;
        } else if (!controls.password.valid) {
            if (controls.password.errors.pattern)
                throw ERROR_PASSWORD;
            if (controls.password.errors.required)
                throw ERROR_EMPTY_PASSWORD;
        } else if (!controls.confirmPassword.valid) {
            throw ERROR_EMPTY_PASSWORD_RENEW;
        }
    }
    /**
     * Validate form
     */
    validateFormPhone() {
        let controls: any = this.registerFormPhone.controls;
        if (this.registerFormPhone.valid) {
            this.phone = controls.phone.value;
            this.passwordPhone = controls.password.value;
            this.emailPhone = controls.email.value;
        } else if (!controls.password.valid) {
            if (controls.password.errors.pattern)
                throw ERROR_PASSWORD;
            if (controls.password.errors.required)
                throw ERROR_EMPTY_PASSWORD;
        } else if (!controls.emailPhone.valid) {
            if (controls.emailPhone.errors.required) throw ERROR_EMPTY_EMAIL;
            else throw ERROR_EMAIL_INVALID;
        }
    }
    /**
     * Register and login
     * @returns 
     */
    register() {
        if (this.loginChangeStatus) {
            try {
                this.validateForm();
            } catch (error) {
                this.analyticsProvider.logEvent(LogEvents.ERROR_REGISTER);
                this.swalProvider.showInfo(error, 'error');
                return;
            }
            this.loadingProvider.present();
            this.userProvider.isRegistering = true;
            this.userProvider.registerDotNet(this.name, this.email, this.password).then(() => {
                this.userProvider.login(this.email, this.password).subscribe(() => {
                    this.analyticsProvider.logEvent(LogEvents.CONTINUE_LOGIN);
                    this.storage.clearItem(Locals.CREDIT_CARDS);
                    this.storage.clearItem(Locals.CREDIT_CARDS_MP);
                    this.storage.clearItem(Locals.CREDIT_CARDS_GEO);
                });
            }).catch(error => {
                this.analyticsProvider.logEvent(LogEvents.ERROR_REGISTER);
                this.userProvider.isRegistering = false;
                this.loadingProvider.dismiss();
                this.swalProvider.showInfo(
                    error.error.Message == API_CREATE_USER_ERROR ? EMAIL_ALREADY_EXISTS : error.error.Message ||
                        ERROR, 'error');
            });
        } else {
            try {
                this.validateFormPhone();
            } catch (error) {
                this.analyticsProvider.logEvent(LogEvents.ERROR_REGISTER);
                this.swalProvider.showInfo(error, 'error');
                return;
            }
            this.loadingProvider.present();
            this.userProvider.isRegistering = true;
            this.userProvider.registerDotNetPhone(this.phone, this.emailPhone, this.passwordPhone).then(() => {
                this.userProvider.loginPhone(this.phone, this.passwordPhone, this.recaptchaVerifier).subscribe(() => {
                    this.analyticsProvider.logEvent(LogEvents.CONTINUE_LOGIN);
                    this.storage.clearItem(Locals.CREDIT_CARDS);
                    this.storage.clearItem(Locals.CREDIT_CARDS_MP);
                    this.storage.clearItem(Locals.CREDIT_CARDS_GEO);
                });
            }).catch(error => {
                this.analyticsProvider.logEvent(LogEvents.ERROR_REGISTER);
                this.userProvider.isRegistering = false;
                this.loadingProvider.dismiss();
                this.swalProvider.showInfo(
                    error.error.Message == API_CREATE_USER_ERROR ? EMAIL_ALREADY_EXISTS : error.error.Message ||
                        ERROR, 'error');
            });
        }
    }
    // go to login page
    login() {
        this.nav.push(LoginWithMailPage);
    }
    loginChange() {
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
    advanceMail() {
        this.visible = !this.visible;
        this.emailView = !this.emailView;
    }
    advancePhone() {
        this.visible = !this.visible;
        this.phoneView = !this.phoneView;
    }
    validateRegisterEmail() {
        let controls = this.registerForm.controls;
        if (this.registerForm.valid) {
            this.email = controls.email.value;
        } else if (!controls.email.valid) {
            throw ERROR_EMAIL_INVALID;
        }
    }
    disableRegisterMail() {
        try {
            this.validateRegisterEmail();
            return false;
        } catch (e) {
            return true;
        }
    }
    validateRegisterPhone() {
        let controls = this.registerFormPhone.controls;
        if (this.registerFormPhone.valid) {
            this.phone = controls.phone.value;
        } else if (!controls.phone.valid) {
            throw ERROR_PHONE_INVALID;
        }
    }
    disableRegisterPhone() {
        try {
            this.validateRegisterPhone();
            return false;
        } catch (e) {
            return true;
        }
    }
}