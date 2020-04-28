import { MercadoPagoProvider } from './../../providers/mercado-pago/mercado-pago';
import { ErrorLog } from './../../models/ErrorLog';
import { LoadingProvider } from './../../providers/loading/loading';
import { UserProvider } from './../../providers/user/user';
import { TokenizeCardPage, Action } from '../tokenizeCard/tokenizeCard';
import { Component } from '@angular/core';
import { NavController, ViewController, ModalController, AlertController, Platform } from 'ionic-angular';
import { PaymentProvider } from "../../providers/payment/payment";
import swal from 'sweetalert2';
import { GeneralProvider } from '../../providers/API/general/general';
import { LogProvider } from '../../providers/log/log';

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

  constructor(public nav: NavController, public viewCtrl: ViewController, public mercadoPagoProvider: MercadoPagoProvider,
    private modalCtrl: ModalController, private userProvider: UserProvider, private loadingProvider: LoadingProvider,
    private alertCtrl: AlertController, public generalProvider: GeneralProvider,
    public logProvider: LogProvider, public platform: Platform) {
    this.init();
  }

  init() {
    this.loadingProvider.present("Cargando...");
    this.platform.registerBackButtonAction(() =>{
      this.nav.pop();
    })
    this.userProvider.getCurrent().subscribe(user => {
      this.user = user;
      this.mercadoPagoProvider.getCards().then(cards => {
        this.cards = cards;
        this.cardsId = '';
        for (const card of this.cards) {
          this.cardsId += card.Id + ',';
        }
        this.cardsId = this.cardsId.substr(0, this.cardsId.length - 1);
        this.customerId = cards[0].CustomerId;

        this.loadingProvider.dismiss();
      }).catch(e => {
        const error : ErrorLog = {
          error: JSON.stringify(e),
          userId: user.email,
          page: "CardsPage",
          function: "init L47",
          module: "mobileApp"
        }
        this.logProvider.addError(error);
        this.logProvider.logErrors(error);
        this.logProvider.sendErrorViaEmail(error);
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
          this.mercadoPagoProvider.deleteCard(cardId).then(cards => {
            this.cards = cards;
            this.loadingProvider.dismiss();
          }).catch(e => {
            swal('No se borró la tarjeta', 'Ocurrió un error al borrar la tarjeta por favor, intentelo nuevamente.', 'error');
            this.loadingProvider.dismiss();
            const error: ErrorLog = {
              error: JSON.stringify(e),
              userId: this.user.email,
              page: "CardsPage",
              function: "deleteCard L94",
              module: "mobileApp"
            }
            this.logProvider.addError(error)
            this.logProvider.logErrors(error);
            this.logProvider.sendErrorViaEmail(error);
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