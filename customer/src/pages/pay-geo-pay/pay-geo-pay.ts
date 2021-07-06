import { Component } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { NavController, NavParams, ViewController } from 'ionic-angular';
import { Card } from '../../models/card';
import { PaymentOrderType } from '../../providers/enums';
import { LoadingProvider } from '../../providers/loading/loading';
import { LogProvider } from '../../providers/log/log';
import { PayPage } from '../abstracts/payment';
import { GeoPayProvider } from './../../providers/geo-pay/geo-pay';

@Component({
  selector: 'page-pay-geo-pay',
  templateUrl: 'pay-geo-pay.html',
})
export class PayGeoPayPage extends PayPage {

  card: Card;
  form: FormGroup;
  procesing: boolean;
  fingerPrint: string;

  constructor(public loadingProvider: LoadingProvider, public viewCtrl: ViewController, private navCtrl: NavController,
    public navParams: NavParams, private geopay: GeoPayProvider, public formBuilder: FormBuilder,
    public logProvider: LogProvider) {

    super(loadingProvider, viewCtrl, navParams);

    this.card = this.navParams.get('card');
    this.fingerPrint = this.navParams.get('fingerPrint');
    this.form = this.formBuilder.group({ cvv: new FormControl('', Validators.compose([this.cvvValid()])) });
    if (this.card && !this.card.RequiresCVV)
      this.checkout();
  }

  async checkout() {
    try {
      this.procesing = true;
      await this.loadingProvider.dismiss();
      await this.loadingProvider.present();
      if (this.type == PaymentOrderType.TAKE_AWAY.valueOf()) {
        try {
          const paymentId = await this.geopay.authorizePayment(this.card.SessionToken, this.card.Token, this.amount, this.card.PaymentMethod.Name,
            this.store.id, this.type, this.card, this.entityId, this.service, this.form.controls.cvv.value, this.fingerPrint,
            this.offerCuponIds, this.discountAmount);
          this.approved(paymentId);
        } catch (e) {
          let error = {
            error: JSON.stringify(e),
            type: 'geoPay button'
          }
          this.logProvider.addError(error);
          this.logProvider.logErrors(error);
          this.rejected();
        }
      } else {
        try {
          let paymentId = await this.geopay.pay(this.card.SessionToken, this.card.Token, this.amount, this.card.PaymentMethod.Name,
            this.store.id, this.type, this.card, this.entityId, this.service, this.form.controls.cvv.value, this.fingerPrint,
            this.offerCuponIds, this.discountAmount);
          this.approved(paymentId);
        } catch (e) {
          let error = {
            error: JSON.stringify(e),
            type: 'geoPay button'
          }
          this.logProvider.addError(error);
          this.logProvider.logErrors(error);
          this.rejected();
        }
      }
    } catch (err) {
      let error = {
        error: JSON.stringify(err),
        type: 'geoPay button trycatch'
      }
      this.logProvider.addError(error);
      this.logProvider.logErrors(error);
    }
  }

  dispose() {
    this.rejected();
  }

  cvvValid(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } => {
      //returns null if is valid
      let ccvPattern: RegExp = /^[0-9]{3,4}$/;
      if (this.card.RequiresCVV)
        return ccvPattern.test(control.value) ? null : { 'cvv': 'Invalid cvv' }
      return null;
    };
  }

  goBack(): void {
    this.navCtrl.pop();
  }

}
