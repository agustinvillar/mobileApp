import { GeoPayProvider } from './../../providers/geo-pay/geo-pay';
import { Component } from '@angular/core';
import { ViewController, NavParams, NavController } from 'ionic-angular';
import { LoadingProvider } from '../../providers/loading/loading';
import { PayPage } from '../abstracts/payment';
import { Card } from '../../models/card';
import {
  FormGroup,
  FormBuilder,
  FormControl,
  Validators,
  ValidatorFn,
  AbstractControl,
} from '@angular/forms';
import { LogProvider } from '../../providers/log/log';
import { AnalyticsProvider } from '../../providers/analytics/analytics';

@Component({
  selector: 'page-pay-geo-pay',
  templateUrl: 'pay-geo-pay.html',
})
export class PayGeoPayPage extends PayPage {
  card: Card;
  form: FormGroup;
  processing: boolean = false;
  fingerPrint: string;
  paymentType:string;
  famId:string;
  userId:string;

  constructor(
    public loadingProvider: LoadingProvider,
    public viewCtrl: ViewController,
    private navCtrl: NavController,
    public navParams: NavParams,
    private geopay: GeoPayProvider,
    public formBuilder: FormBuilder,
    public logProvider: LogProvider,
    private analyticsProvider: AnalyticsProvider,
  ) {
    super(loadingProvider, viewCtrl, navParams);

    this.card = this.navParams.get('card');
    this.fingerPrint = this.navParams.get('fingerPrint');
    this.paymentType = this.navParams.get('isTable')?'tableOpening':'takeAway';
    this.famId = this.navParams.get('familyId');
    this.userId = this.navParams.get('userId');
    this.form = this.formBuilder.group({
      cvv: new FormControl('', Validators.compose([this.cvvValid()])),
    });
    if (this.card && !this.card.RequiresCVV) this.checkout();
    
  }

  async checkout() {
    try {
      this.processing = true;
      await this.loadingProvider.dismiss();
      await this.loadingProvider.present();
      this.geopay
        .pay(
          this.card.SessionToken,
          this.card.Token,
          this.amount,
          this.card.PaymentMethod.Name,
          this.store.id,
          this.type,
          this.card,
          this.entityId,
          this.userId,
          this.paymentType,
          this.service,
          this.form.controls.cvv.value,
          this.fingerPrint,
          this.offerCuponIds,
          this.discountAmount,
          this.famId,
        )
        .then((paymentId) => {
          this.approved(paymentId);
        })
        .catch((e) => {
          this.analyticsProvider.logButtonClicked('err_paymentRejectedGeoPay', 'PAY_GEOPAY');
          let error = {
            error: JSON.stringify(e),
            type: 'geoPay button',
          };
          this.logProvider.addError(error);
          this.logProvider.logErrors(error);
          this.rejected();
        });
    } catch (err) {
      this.analyticsProvider.logButtonClicked('err_paymentErrorGeoPay', 'PAY_GEOPAY');
      console.log('payment error', err);
      let error = {
        error: JSON.stringify(err),
        type: 'geoPay button trycatch',
      };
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
        return ccvPattern.test(control.value) ? null : { cvv: 'Invalid cvv' };
      return null;
    };
  }

  goBack(): void {
    this.navCtrl.pop();
  }
}
