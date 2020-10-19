import { Component } from '@angular/core';
import { NavParams, AlertController, NavController } from 'ionic-angular';
import firebase from 'firebase';
import { LoadingProvider } from '../../providers/loading/loading';

@Component({
  selector: 'page-number-verification',
  templateUrl: 'number-verification.html',
})
export class NumberVerificationPage {
  public recaptchaVerifier: firebase.auth.RecaptchaVerifier;
  phoneNumber: any = '';
  constructor(public navCtrl: NavController,public loadingProvider: LoadingProvider, public navParams: NavParams, private alertCtrl: AlertController) {
  }
  
  ionViewDidLoad() {
    this.recaptchaVerifier = new firebase.auth.RecaptchaVerifier('recaptcha-container');
  }

  signIn() {
    const appVerifier = this.recaptchaVerifier;
    const phoneNumberString = "+598" + this.phoneNumber;

    firebase.auth().signInWithPhoneNumber(phoneNumberString, appVerifier).then(async confirmationResult =>{ 
      console.log(confirmationResult.verificationId);
      let prompt = await this.alertCtrl.create({
        title: "Ingresa el código de confirmación",
        inputs: [{ name: 'confirmationCode', placeholder: 'Código de Confirmación'}],
        buttons: [
          {
            text: 'Cancelar',
            handler: data=>{ console.log('Cancelar'); }
          },
          {
            text: 'Enviar',
            handler: data=>{
              confirmationResult.confirm(data.confirmationCode).then(result=>{
                console.log(result);
              }).catch(error=>{
                console.log(error);
              })
            }
          }
        ],
      });
      await prompt.present();
    }).catch(error=>{
      console.error('Mensaje NO ENVIADO', error);
    });
  }
}