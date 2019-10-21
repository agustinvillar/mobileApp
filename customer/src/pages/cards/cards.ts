import { LoadingProvider } from './../../providers/loading/loading';
import { UserProvider } from './../../providers/user/user';
import { TokenizeCardPage, Action } from '../tokenizeCard/tokenizeCard';
import { Component } from '@angular/core';
import { NavController, ViewController, ModalController, AlertController } from 'ionic-angular';
import { PaymentProvider } from "../../providers/payment/payment";
import swal from 'sweetalert2';
import { DomSanitizer, SafeScript } from '@angular/platform-browser';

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
    private alertCtrl: AlertController, private sanitizer: DomSanitizer) {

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
        const html = '<script src="https://www.mercadopago.com.uy/integrations/v1/web-tokenize-checkout.js" data-public-key="TEST-5f01a274-4450-4376-8117-f77e41a99fe2" data-customer-id="' + this.customerId + '" data-card-ids="' + this.cardsId + '"></script>';
        console.log(html);
        this.html = this.sanitizer.bypassSecurityTrustHtml(html);
        this.loadingProvider.dismiss();
      }).catch(error => {
        this.loadingProvider.dismiss();
      });
    });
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
