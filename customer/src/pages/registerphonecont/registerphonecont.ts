import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import firebase from 'firebase';
import { UserProvider } from '../../providers/user/user';
import { FormGroup, FormBuilder, FormControl, Validators, AbstractControl } from '@angular/forms';
import { namePattern, emailPattern } from '../../providers/constants';
import { SwalProvider } from '../../providers/swal/swal';
import { LoadingProvider } from '../../providers/loading/loading';

@Component({
  selector: 'page-registerphonecont',
  templateUrl: 'registerphonecont.html',
})
export class RegisterphonecontPage {

  recaptchaVerifier: firebase.auth.RecaptchaVerifier;
  name: string;
  email: string;
  phoneNumber: number;
  renderedCaptchaId: number;
  registerPhoneForm: FormGroup;
  isRegisteringWithPhone: boolean = false;
  confirmation;
  sixDigitCode: number;
  codeResend: boolean = false;
  confirmationForm: FormGroup;
  codeInput: Array<number> = [];
  recaptchaVerifierResend: firebase.auth.RecaptchaVerifier;

  constructor(public navCtrl: NavController, public navParams: NavParams, private userProvider: UserProvider,
    private formBuilder: FormBuilder, private swalProvider: SwalProvider, private loadingProvider: LoadingProvider) {
    this.phoneNumber = navParams.get('phone');

    this.registerPhoneForm = formBuilder.group({
      'name': new FormControl('', Validators.compose([Validators.required, Validators.pattern(namePattern), Validators.minLength(2), Validators.maxLength(50)])),
      'email': new FormControl('', Validators.compose([Validators.required, Validators.pattern(emailPattern)]))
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


  ionViewDidLoad() {
    this.recaptchaVerifier = new firebase.auth.RecaptchaVerifier('recaptcha-container');
    this.recaptchaVerifier.render().then((renderId) => {
      this.renderedCaptchaId = renderId;
    })
  }

  validateRegisterPhoneForm() {
    let controls = this.registerPhoneForm.controls;

    if (this.registerPhoneForm.valid) {
      this.name = controls.name.value;
      this.email = controls.email.value;
    }
    else if (!controls.name.valid) {
      throw "Ingrese un nombre válido";
    }
    else if (!controls.email.valid) {
      throw "Ingrese un email válido"
    }
  }

  validateConfirmationForm() {
    let controls = this.confirmationForm.controls;
    if (this.confirmationForm.valid) {
      this.sixDigitCode = controls.codeInput1.value + controls.codeInput2.value + controls.codeInput3.value
        + controls.codeInput4.value + controls.codeInput5.value + controls.codeInput6.value;
    }
    else if (!controls.sixDigitCode.valid) {
      throw "El código ingresado no es válido";
    }
  }

  async signIn() {
    try {
      this.loadingProvider.present(null, true);
      this.validateRegisterPhoneForm();
      const appVerifier = this.recaptchaVerifier;
      const phoneNumberString = "+598" + this.phoneNumber;
      try {
        this.confirmation = await this.userProvider.loginWithPhone(this.email, phoneNumberString, appVerifier);
        this.isRegisteringWithPhone = true;
        this.loadingProvider.dismiss();
      }
      catch (err) {
        this.loadingProvider.dismiss();
        this.swalProvider.showInfo('Ha ocurrido un error al registrarse con celular, por favor intente mas tarde', 'error');
        this.isRegisteringWithPhone = false;
      }
    }
    catch (err) {
      this.loadingProvider.dismiss();
      this.swalProvider.showInfo(err, 'error');
    }
  }

  isControlOk(name: string, typeError: string) {
    let frmControl: AbstractControl = this.registerPhoneForm.get(name);
    return !frmControl.hasError(typeError);
  }

  wasTouched(name: string) {
    let frmControl: AbstractControl = this.registerPhoneForm.get(name);
    return frmControl.touched;
  }

  enterCode() {
    try {
      this.loadingProvider.present(null, true);
      this.validateConfirmationForm();
      this.confirmation.confirm(this.sixDigitCode).then((result) => {
        this.userProvider.updateUserPosition();
        this.userProvider.updateUserName(this.name);
        this.loadingProvider.dismiss();
      }).catch(err => {
        console.log(err);
      });
    }
    catch (err) {
      this.loadingProvider.dismiss();
      this.swalProvider.showInfo(err, 'error');
    }
  }

  async resendCode() {
    this.codeResend = true;
    try{
      this.recaptchaVerifierResend = new firebase.auth.RecaptchaVerifier('recaptcha-container-resend');
      this.recaptchaVerifierResend.render().then(() => {
        this.recaptchaVerifierResend.verify().then(async (asd)=>{
          this.loadingProvider.present();
          const appVerifier = this.recaptchaVerifierResend;
          const phoneNumberString = "+598" + this.phoneNumber;
          this.confirmation = await this.userProvider.loginWithPhone(this.email, phoneNumberString, appVerifier);
          this.loadingProvider.dismiss();
        });
      });
    }
    catch(err){
      console.log(err);
    }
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
