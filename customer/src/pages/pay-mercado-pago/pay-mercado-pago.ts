import { PaymentProvider } from './../../providers/payment/payment';
import { PayPage } from './../pay/pay';
import { User } from './../../models/user';
import { PaymentReference, PaymentStatus } from './../../models/paymentReference';
import { LoadingProvider } from './../../providers/loading/loading';
import { UserProvider } from './../../providers/user/user';
import { Component } from '@angular/core';
import { NavParams, ViewController } from 'ionic-angular';
import { InAppBrowserOptions, InAppBrowser } from '@ionic-native/in-app-browser';
import { AngularFirestore } from 'angularfire2/firestore';
import { GeneralProvider } from '../../providers/API/general/general';
import { LogProvider } from '../../providers/log/log';
import { API_URL } from '../../providers/constants';
import { ErrorLog } from '../../models/ErrorLog';
import { MercadoPagoProvider } from '../../providers/mercado-pago/mercado-pago';

@Component({
  selector: 'page-pay-mercado-pago',
  templateUrl: 'pay-mercado-pago.html',
})
export class PayMercadoPagoPage extends PayPage {

  cards: any;
  customerId: string;
  cardsId: string;
  html: any;
  user: User;

  constructor(protected loadingProvider: LoadingProvider, protected viewCtrl: ViewController,
    protected navParams: NavParams, private iab: InAppBrowser, private afs: AngularFirestore,
    private generalProvider: GeneralProvider, private mercadoPagoProvider: MercadoPagoProvider) {
    super(loadingProvider, viewCtrl, navParams);
    this.loadingProvider.present('Cargando...');
    this.checkout();
  }

  checkout() {

    // this.user = this.userProvider.currentUser;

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

          const html = API_URL + `Payment/New?cards=${this.cardsId}&jwt=${token}&amount=${this.amount}&customerId=${this.customerId}&reference=${reference}&storeId=${this.store.id}&tipo=${this.type}&service=${this.service}`;
          const options: InAppBrowserOptions = { zoom: 'no', hardwareback: 'no', location: 'no' };
          const browser = this.iab.create(html, '_blank', options);

          browser.hide();

          const subs = browser.on('exit').subscribe(() => {
            this.rejected();
          });

          browser.on('loadstop').subscribe(() => {
            setTimeout(() => {
              browser.show();
            }, 100);
          });

          this.afs.collection("paymentsReference").doc<PaymentReference>(reference).valueChanges().subscribe(pay => {
            if (pay.status != PaymentStatus.IN_PROCESS && pay.status == PaymentStatus.APPROVED) {
              subs.unsubscribe();
              browser.close();
              this.approved(pay.paymentId);
            }
            if (pay.status != PaymentStatus.IN_PROCESS && pay.status == PaymentStatus.REJECTED) {
              subs.unsubscribe();
              browser.close();
              this.rejected();
            }
          });
        });

      }).catch(e => {
        const error: ErrorLog = {
          error: JSON.stringify(e),
          userId: this.user.email,
          page: "PayPage",
          function: "init L90",
          module: "mobileApp"
        }
        // this.logProvider.addError(error)
        // this.logProvider.logErrors(error);
        // this.logProvider.sendErrorViaEmail(error)
        this.rejected();
      });
    }).catch(e => {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        userId: this.user.email,
        page: "PayPage",
        function: "init L112",
        module: "mobileApp"
      }
      // this.logProvider.addError(error)
      // this.logProvider.logErrors(error);
      // this.logProvider.sendErrorViaEmail(error);
      this.rejected();
    });
  }
}
