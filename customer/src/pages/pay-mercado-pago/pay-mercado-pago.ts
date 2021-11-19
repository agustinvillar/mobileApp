import { PaymentStatus } from './../../models/paymentReference';
import { LoadingProvider } from './../../providers/loading/loading';
import { Component } from '@angular/core';
import { NavParams, ViewController } from 'ionic-angular';
import { InAppBrowserOptions, InAppBrowser } from '@ionic-native/in-app-browser';
import { GeneralProvider } from '../../providers/API/general/general';
import { LogProvider } from '../../providers/log/log';
import { API_URL } from '../../providers/constants';
import { ErrorLog } from '../../models/ErrorLog';
import { MercadoPagoProvider } from '../../providers/mercado-pago/mercado-pago';
import { PayPage } from '../abstracts/payment';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { ERROR_PAYMENT } from '../../providers/errors';

@Component({
  selector: 'page-pay-mercado-pago',
  templateUrl: 'pay-mercado-pago.html',
})
export class PayMercadoPagoPage extends PayPage {

  cards: any;
  customerId: string;
  paymentError: string ='';
  cardsId: string;
  html: any;

  constructor(protected loadingProvider: LoadingProvider, protected viewCtrl: ViewController,
    protected navParams: NavParams, private iab: InAppBrowser, private generalProvider: GeneralProvider,
    private mercadoPagoProvider: MercadoPagoProvider, private logProvider: LogProvider, private analyticsProvider: AnalyticsProvider) {
    super(loadingProvider, viewCtrl, navParams);
    this.checkout();
  }

  ionViewDidLoad(){
    this.analyticsProvider.logEvent('mn_open_mercadopago', 'PAY_MERCADO_PAGO');
  }
  /**
   * Checkout Mercado Pago
   */
  async checkout() {
   
    this.loadingProvider.present();
    this.mercadoPagoProvider.getCards().then(cards => {
      this.cards = cards;
      this.cardsId = '';
      for (const card of this.cards) {
        this.cardsId += card.Id + ',';
      }
      this.cardsId = this.cardsId.substr(0, this.cardsId.length - 1);
      this.customerId = cards[0].CustomerId;

      this.mercadoPagoProvider.createPaymentReference().then(reference => {
        this.generalProvider.getJsonWebToken().then(token => {
         this.loadingProvider.dismiss();
          const offerCuponIds = this.offerCuponIds ? '&offerCupons='+this.offerCuponIds.join(',') : '';

          const url = API_URL + `MercadoPago/NewPayment?cards=${this.cardsId}&` +
            `jwt=${token}&amount=${this.amount}&customerId=${this.customerId}&` +
            `reference=${reference}&storeId=${this.store.id}&tipo=${this.type}&` +
            `service=${this.service}&entityId=${this.entityId}&` +
            `discountAmount=${this.discountAmount}${offerCuponIds}`;

            console.log(url);

          const options: InAppBrowserOptions = { zoom: 'no', hardwareback: 'no', location: 'no' };
          const browser = this.iab.create(url, '_blank', options);

          browser.hide();

          const subs = browser.on('exit').subscribe(() => {
            this.rejected(ERROR_PAYMENT);
          });

          const loadstop = browser.on('loadstop').subscribe(() => {
            setTimeout(() => {
              loadstop.unsubscribe();
              browser.show();
            }, 300);
          });

          console.log(reference);

          this.mercadoPagoProvider.listenPaymentReference(reference).subscribe(pay => {
            console.log(pay);
           
            if (pay.status == PaymentStatus.APPROVED) {
              this.analyticsProvider.logEvent('mn_mercadopago_pay', 'PAY_MERCADO_PAGO');
              subs.unsubscribe();
              browser.close();
              this.approved(pay.paymentId);
            }
            else if (pay.status == PaymentStatus.REJECTED) {
              if(this.paymentError=='' && pay.message){
                this.paymentError=pay.message;
              }
              subs.unsubscribe();
              browser.close();
              this.rejected(this.paymentError);
            }

            return; 
          });
        });

      }).catch(e => {
        this.analyticsProvider.logEvent('err_paymentRejectedMP', 'PAY_MERCADO_PAGO');
        const error: ErrorLog = {
          error: JSON.stringify(e),
          page: "PayPage",
          function: "init L90",
          module: "mobileApp"
        }
        this.logProvider.addError(error)
        this.logProvider.logErrors(error);
        this.logProvider.sendErrorViaEmail(error)
        this.rejected(ERROR_PAYMENT);
      });
    }).catch(e => {
      this.analyticsProvider.logEvent('mn_paymentErrorMP', 'PAY_MERCADO_PAGO');
      const error: ErrorLog = {
        error: JSON.stringify(e),
        page: "PayPage",
        function: "init L112",
        module: "mobileApp"
      }
      this.logProvider.addError(error)
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
      this.rejected(ERROR_PAYMENT);
    });
  }
}
