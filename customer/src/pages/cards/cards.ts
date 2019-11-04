import { MercadoPagoPublicKey } from './../../app/app.module';
import { LoadingProvider } from './../../providers/loading/loading';
import { UserProvider } from './../../providers/user/user';
import { TokenizeCardPage, Action } from '../tokenizeCard/tokenizeCard';
import { Component } from '@angular/core';
import { NavController, ViewController, ModalController, AlertController } from 'ionic-angular';
import { PaymentProvider } from "../../providers/payment/payment";
import swal from 'sweetalert2';
import { InAppBrowser } from '@ionic-native/in-app-browser';
import { InAppBrowserOptions } from 'ionic-native';

@Component({
  selector: 'page-cards',
  templateUrl: 'cards.html',
})
export class CardsPage {

  cards: any;
  user: any;
  customerId: string;
  cardsId: string;
  html: any;

  constructor(public nav: NavController, public viewCtrl: ViewController, public paymentProvider: PaymentProvider,
    private modalCtrl: ModalController, private userProvider: UserProvider, private loadingProvider: LoadingProvider,
    private alertCtrl: AlertController, private iab: InAppBrowser) {

    this.init();
  }

  init() {
    this.loadingProvider.present("Cargando...");
    this.userProvider.getCurrent().subscribe(user => {
      this.user = user;
      this.paymentProvider.getCards(user.email).then(cards => {
        this.cards = cards;
        this.cardsId = '';
        for (const card of this.cards) {
          this.cardsId += card.Id + ',';
        }
        this.cardsId = this.cardsId.substr(0, this.cardsId.length - 1);
        this.customerId = cards[0].CustomerId;

        //Genero el html de las tarjetas, para que MP lo injecte.
        let checkoutMercadoPago = document.createElement('script');
        checkoutMercadoPago.setAttribute("src", "https://www.mercadopago.com.uy/integrations/v1/web-tokenize-checkout.js");
        checkoutMercadoPago.setAttribute("data-public-key", MercadoPagoPublicKey);
        checkoutMercadoPago.setAttribute("data-customer-id", this.customerId);
        checkoutMercadoPago.setAttribute("data-card-ids", this.cardsId);
        checkoutMercadoPago.setAttribute("data-transaction-amount", "100");
        checkoutMercadoPago.setAttribute("data-elements-color", "#f14c13");
        let form = document.getElementById('procesarPago') as HTMLFormElement;
        form.appendChild(checkoutMercadoPago);
        const html = 'data:text/html;base64,' + btoa(form.outerHTML);

        const options: InAppBrowserOptions = { zoom: 'no', hardwareback: 'no', location: 'yes' };
        const browser = this.iab.create(html, '_blank', options);

        form.style.display = 'none'; //After opens browser, hidden the pay button

        browser.on('exit').subscribe(() => {
          console.log('cerro inappbrowser');
        });

        this.loadingProvider.dismiss();
      }).catch(error => {
        console.log(error);

        this.loadingProvider.dismiss();
      });
    });
  }

  onSubmit() {
    // e.preventDefault();
    // e.stopPropagation();
    // return false;
    console.log('entra al onsubmit');
  }

  // dismiss modal
  dismiss() {
    this.viewCtrl.dismiss();
  }
  deleteCard(cardId, firtsDigits, lastDigits) {
    const cardNumber = firtsDigits + '********' + lastDigits;
    const alert = this.alertCtrl.create({
      message: '¿Eliminar la tarjeta ' + cardNumber + '?',
      buttons: [{
        text: 'SI', handler: () => {
          this.loadingProvider.present('Borrando...');
          this.paymentProvider.deleteCard(cardId, this.user.email).then(() => {
            this.loadingProvider.dismiss();
            this.init();
          }).catch(error => {
            swal('No se borró la tarjeta', 'Ocurrió un error al borrar la tarjeta por favor, intentelo nuevamente.', 'error');
            this.loadingProvider.dismiss();
          });
        }
      }, { text: 'NO' }]
    });
    alert.present();
  }
  addCard() {
    const modal = this.modalCtrl.create(TokenizeCardPage, { type: Action.ADD_CARD });
    modal.present();
    modal.onDidDismiss(() => {
      this.init();
    });
  }
}
