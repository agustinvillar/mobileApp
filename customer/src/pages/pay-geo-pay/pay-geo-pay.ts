import { GeoPayProvider } from './../../providers/geo-pay/geo-pay';
import { Component } from '@angular/core';
import { ViewController, NavParams, NavController } from 'ionic-angular';
import { LoadingProvider } from '../../providers/loading/loading';
import { PayPage } from '../abstracts/payment';
import { Card } from '../../models/card';
import { CreditCardProvider } from '../../providers/creditCards/creditCards';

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
import { ERROR_PAYMENT } from '../../providers/errors';
import { LogEvents, Views, PaymentOrderType } from '../../providers/enums';
import { Store } from '../../models/store';

@Component({
    selector: 'page-pay-geo-pay.html',
    templateUrl: 'pay-geo-pay.html',
})
export class PayGeoPayPage extends PayPage {
    card: Card;
    form: FormGroup;
    processing: boolean = false;
    fingerPrint: string;
    type: any = 0;
    store: Store;
    constructor(
        public loadingProvider: LoadingProvider,
        public viewCtrl: ViewController,
        private navCtrl: NavController,
        public navParams: NavParams,
        private geopay: GeoPayProvider,
        public formBuilder: FormBuilder,
        public logProvider: LogProvider,
        private analyticsProvider: AnalyticsProvider,
        public creditCard: CreditCardProvider
    ) {
        super(loadingProvider, viewCtrl, navParams);
        this.analyticsProvider.trackPage(Views.GEOPAY);
        this.processing = false;
        this.card = this.navParams.get('card');
        this.type = this.navParams.get('type');
        this.store = this.navParams.get('store');
        this.fingerPrint = this.navParams.get('fingerPrint');
        this.form = this.formBuilder.group({
            cvv: new FormControl('', Validators.compose([this.cvvValid()])),
        });
        if (this.card && !this.card.RequiresCVV) this.checkout();
    }
    async checkout() {
        try {
            this.store.isMarket ?
                this.analyticsProvider.logEvent(LogEvents.PAY_MARKET) :
                this.type = PaymentOrderType.TAKE_AWAY ?
                    this.analyticsProvider.logEvent(LogEvents.PAY_TA) :
                    this.analyticsProvider.logEvent(LogEvents.PAY_TABLE);

            if (this.card.RequiresCVV) {

                this.store.isMarket ?
                    this.analyticsProvider.logEvent(LogEvents.ENTER_CVV_MARKET) :
                    this.type = PaymentOrderType.TAKE_AWAY ?
                        this.analyticsProvider.logEvent(LogEvents.ENTER_CVV_TA) :
                        this.analyticsProvider.logEvent(LogEvents.ENTER_CVV_TABLE);
            }

            this.processing = true;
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
                    this.service,
                    this.form.controls.cvv.value,
                    this.fingerPrint,
                    this.offerCuponIds,
                    this.discountAmount
                )
                .then((paymentId) => {
                    this.analyticsProvider.logEvent(LogEvents.SUCCESS_PURCHASE);
                    this.approved(paymentId);
                })
                .catch((e) => {
                    this.processing = false;
                    this.type = PaymentOrderType.TAKE_AWAY ?
                        this.analyticsProvider.logEvent(LogEvents.REJECTED_PAYMENT_TA) :
                        this.analyticsProvider.logEvent(LogEvents.REJECTED_PAYMENT_TABLE);
                    let error = {
                        error: JSON.stringify(e),
                        type: 'geoPay button',
                    };
                    this.logProvider.addError(error);
                    this.logProvider.logErrors(error);
                    this.rejected(ERROR_PAYMENT);
                });
        } catch (err) {
            this.processing = false;
            this.analyticsProvider.logEvent(LogEvents.ERROR_PAYMENT_GEOPAY);
            console.error('payment error', err);
            let error = {
                error: JSON.stringify(err),
                type: 'geoPay button trycatch',
            };
            this.logProvider.addError(error);
            this.logProvider.logErrors(error);
        }
    }
    dispose() {
        this.rejected(ERROR_PAYMENT);
    }
    cvvValid(): ValidatorFn {
        return (control: AbstractControl): {
            [key: string]: any
        } => {
            //returns null if is valid
            let ccvPattern: RegExp = /^[0-9]{3,4}$/;
            if (this.card.RequiresCVV)
                return ccvPattern.test(control.value) ? null : {
                    cvv: 'Invalid cvv'
                };
            return null;
        };
    }
    goBack(): void {
        this.analyticsProvider.logEvent(LogEvents.BACK_HOME);
        this.navCtrl.pop();
    }
}