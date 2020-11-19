import { Component } from '@angular/core';
import { NavController, NavParams } from 'ionic-angular';
import firebase from 'firebase';
import { UserProvider } from '../../providers/user/user';
import { FormGroup, FormBuilder, FormControl, Validators, AbstractControl } from '@angular/forms';
import { namePattern, emailPattern } from '../../providers/constants';

@Component({
  selector: 'page-registerphonecont',
  templateUrl: 'registerphonecont.html',
})
export class RegisterphonecontPage {

  recaptchaVerifier: firebase.auth.RecaptchaVerifier;
  email: string;
  phoneNumber: number;
  renderedCaptchaId: number;
  registerPhoneForm: FormGroup

  constructor(public navCtrl: NavController, public navParams: NavParams, private userProvider: UserProvider,
    private formBuilder: FormBuilder) {
    this.phoneNumber = navParams.get('phone');

    this.registerPhoneForm = formBuilder.group({
      'name': new FormControl('', Validators.compose([Validators.required, Validators.pattern(namePattern), Validators.minLength(2), Validators.maxLength(50)])),
      'email': new FormControl('', Validators.compose([Validators.required, Validators.pattern(emailPattern)]))
    })
  }

  
  ionViewDidLoad() {
    this.recaptchaVerifier = new firebase.auth.RecaptchaVerifier('recaptcha-container');
    this.recaptchaVerifier.render().then((renderId)=>{
      this.renderedCaptchaId = renderId;
    })
  }

  signIn() {
    const appVerifier = this.recaptchaVerifier;
    const phoneNumberString = "+598" + this.phoneNumber;
    this.userProvider.loginWithPhone(this.email, phoneNumberString, appVerifier)
  }

  isControlOkName(name: string, typeError: string){
    let frmControl: AbstractControl = this.registerPhoneForm.get(name);
    return !frmControl.hasError(typeError);
  }

  wasTouchedName(name: string){
    let frmControl: AbstractControl = this.registerPhoneForm.get(name);
    return frmControl.touched;
  }

}
