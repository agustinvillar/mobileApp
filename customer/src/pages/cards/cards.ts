import { Component } from '@angular/core';
import { AlertController, ModalController, NavController, Platform, ViewController } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { GeneralProvider } from '../../providers/API/general/general';
import { ERROR_CARD_REMOVAL } from '../../providers/errors';
import { LogProvider } from '../../providers/log/log';
import { SwalProvider } from '../../providers/swal/swal';
import { LandingPage } from '../landing/landing';
import { ErrorLog } from './../../models/ErrorLog';
import { LoadingProvider } from './../../providers/loading/loading';
import { MercadoPagoProvider } from './../../providers/mercado-pago/mercado-pago';
import { UserProvider } from './../../providers/user/user';
import { MercadoPagoAddCardPage } from './../mpCardAdd/mpCardAdd';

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
  subscription: Subscription;

  constructor(
    public nav: NavController, public viewCtrl: ViewController, public mercadoPagoProvider: MercadoPagoProvider,
    private modalCtrl: ModalController, private userProvider: UserProvider, private loadingProvider: LoadingProvider,
    private alertCtrl: AlertController, public generalProvider: GeneralProvider, public logProvider: LogProvider, 
    public platform: Platform, public swalProvider: SwalProvider
    ) {
    this.init();
  }

  init() {
    this.loadingProvider.present("Cargando...");
    this.platform.registerBackButtonAction(() => {
      if (this.nav.canGoBack()) {
        this.nav.pop();
      } else {
        this.nav.setRoot(LandingPage)
      }
    });
    this.subscription = this.userProvider.getCurrent().subscribe(user => {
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
        const error: ErrorLog = {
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

  // dismiss modal
  dismiss() {
    this.viewCtrl.dismiss();
    if (this.subscription) { this.subscription.unsubscribe(); }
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
            this.swalProvider.showInfo(ERROR_CARD_REMOVAL, 'error');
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
    const modal = this.modalCtrl.create(MercadoPagoAddCardPage);
    modal.present();
    modal.onDidDismiss(() => {
      this.init();
    });
  }
}
