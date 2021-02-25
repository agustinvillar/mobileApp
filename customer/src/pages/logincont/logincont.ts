import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import { FormGroup, FormBuilder, FormControl, Validators, AbstractControl } from '@angular/forms';
import { emailPattern, phonePattern } from '../../providers/constants';
import { LoginType } from '../../providers/enums';
import firebase from 'firebase';
import { UserProvider } from '../../providers/user/user';
import { LoadingProvider } from '../../providers/loading/loading';
import { SwalProvider } from '../../providers/swal/swal';
import { Country } from '../../models/country';
import { CountryProvider } from '../../providers/country/country';


@Component({
  selector: 'page-logincont',
  templateUrl: 'logincont.html',
})
export class LogincontPage {

  loginFormMail: FormGroup;
  loginFormPhone: FormGroup;
  confirmationForm: FormGroup;
  loginType: number = 0;
  phone: string;
  countryCode: string;
  recaptchaVerifier: firebase.auth.RecaptchaVerifier;
  confirmation;
  isLoginInWithPhone: boolean;
  sixDigitCode: string;
  email: string;
  country: Country;
  countries: Country[];
  password: string;

  constructor(public navCtrl: NavController, public navParams: NavParams, private formBuilder: FormBuilder,
    private userProvider: UserProvider, private loadingProvider: LoadingProvider,
    private swalProvider: SwalProvider, private countryProvider: CountryProvider) {
      this.countries = this.countryProvider.getCountries();
      this.countries.sort((a,b)=>{
        if(a.name < b.name)
          return -1;
        if(a.name > b.name)
          return 1;
        return 0;
      })
    this.loginFormMail = formBuilder.group({
      'email': new FormControl('', Validators.compose([Validators.required, Validators.pattern(emailPattern)])),
      'password': new FormControl('', Validators.required)
    });
    this.loginFormPhone = formBuilder.group({
      'phone': new FormControl('', Validators.compose([Validators.pattern(phonePattern), Validators.maxLength(9), Validators.required])),
      'country': new FormControl('', Validators.compose([Validators.required]))
    });
    this.confirmationForm = formBuilder.group({
      'codeInput1': new FormControl('', Validators.compose([Validators.required])),
      'codeInput2': new FormControl('', Validators.compose([Validators.required])),
      'codeInput3': new FormControl('', Validators.compose([Validators.required])),
      'codeInput4': new FormControl('', Validators.compose([Validators.required])),
      'codeInput5': new FormControl('', Validators.compose([Validators.required])),
      'codeInput6': new FormControl('', Validators.compose([Validators.required])),
    });
  }

  validateEmailForm(){
    let controls = this.loginFormMail.controls;

    if(this.loginFormMail.valid){
      this.email = controls.email.value;
      this.password = controls.password.value;
    }
  }

  validatePhoneForm() {
    let controls = this.loginFormPhone.controls;

    if (this.loginFormPhone.valid){
      this.phone = controls.phone.value;
      this.countryCode = controls.country.value.code
    }
    else if(!controls.phone.valid){
      if(controls.phone.errors.required) throw "El celular no puede estar vacío";
      else throw "El celular no es válido";
    }
    else if(!controls.country.valid){
      throw "Debe ingresar un código identificador para continuar";
    }
  }

  validateConfirmationForm() {
    let controls = this.confirmationForm.controls;

    if (this.confirmationForm.valid)
      this.sixDigitCode = controls.codeInput1.value + controls.codeInput2.value + controls.codeInput3.value
        + controls.codeInput4.value + controls.codeInput5.value + controls.codeInput6.value;
    else{
      throw "Código inválido, verifique que el mismo sea correcto e intente nuevamente";
    }
  }

  isControlOkEmail(name: string, typeError: string) {
    let frmControl: AbstractControl = this.loginFormMail.get(name);
    return !frmControl.hasError(typeError);
  }

  wasTouchedEmail(name: string) {
    let frmControl: AbstractControl = this.loginFormMail.get(name);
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

  loginWithPhone() {
    this.loginType = LoginType.Phone;
    setTimeout(() => {
      this.recaptchaVerifier = new firebase.auth.RecaptchaVerifier('recaptcha-container');
      this.recaptchaVerifier.render();
    }, 500);
  }

  loginWithEmail() {
    this.loginType = LoginType.Email;
  }

  async loginWithPhoneCont() {
    try {
      this.loadingProvider.present();
      this.validatePhoneForm();
      const phone = this.countryCode + this.phone;
      const appVerifier = this.recaptchaVerifier;
      this.confirmation = await this.userProvider.loginWithPhone(null, phone, appVerifier);
      this.isLoginInWithPhone = true;
      this.loadingProvider.dismiss();
    }
    catch (err) {
      console.log('error', err);
      this.loadingProvider.dismiss();
      this.swalProvider.showInfo(err, 'error');
    }
  }

  async loginWithEmailCont(){
    try {
      this.validateEmailForm();
      this.loadingProvider.present();
      await this.userProvider.login(this.email, this.password).subscribe(authData => {
        this.loadingProvider.dismiss();
      }, error => {
        this.loadingProvider.dismiss();
        this.swalProvider.showInfo(
          "El correo electrónico y la contraseña que ingresaste no coinciden con nuestros registros. Por favor, revisa e inténtalo de nuevo.", 
          'error'
        );
      });
    }
    catch (error) {
      this.swalProvider.showInfo(error, 'error');
      this.loadingProvider.dismiss();
    }
  }

  finishPhoneLogin() {
    try{
      this.loadingProvider.present();
      this.validateConfirmationForm();
      this.confirmation.confirm(this.sixDigitCode).then((result) => {
        this.userProvider.updateUserPosition();
        this.loadingProvider.dismiss();
      }).catch(err => {
        this.loadingProvider.dismiss();
      });
    }
    catch(error){
      this.swalProvider.showInfo(error, 'error')
      this.loadingProvider.dismiss();
    }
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

  moveFocus(event, nextElement, previousElement) {
    if (event.keyCode === 8 && previousElement) {
      previousElement.setFocus();
    } else if (event.keyCode >= 48 && event.keyCode <= 57) {
      if (nextElement) {
        nextElement.setFocus();
      }
    } else if (event.keyCode >= 96 && event.keyCode <= 105) {
      if (nextElement) {
        nextElement.setFocus();
      }
    } else {
      event.path[0].value = '';
    }
  }
}
