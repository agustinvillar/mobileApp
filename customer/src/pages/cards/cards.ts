import { MercadoPagoPublicKey } from './../../app/app.module';
import { LoadingProvider } from './../../providers/loading/loading';
import { UserProvider } from './../../providers/user/user';
import { TokenizeCardPage, Action } from '../tokenizeCard/tokenizeCard';
import { Component } from '@angular/core';
import { NavController, ViewController, ModalController, AlertController } from 'ionic-angular';
import { PaymentProvider } from "../../providers/payment/payment";
import swal from 'sweetalert2';
import { InAppBrowser } from '@ionic-native/in-app-browser';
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

  constructor(public nav: NavController, public viewCtrl: ViewController, public paymentProvider: PaymentProvider,
    private modalCtrl: ModalController, private userProvider: UserProvider, private loadingProvider: LoadingProvider,
    private alertCtrl: AlertController, private iab: InAppBrowser, public generalProvider: GeneralProvider,
    public logProvider: LogProvider) {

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

        this.loadingProvider.dismiss();
      }).catch(error => {
        this.generalProvider.getServerIncremental().then(time =>{
          this.logProvider.addError({
            error:error,
            date: time,
            userId: this.user.id,
            page:"CardsPage",
            function:"init L47",
            module:"mobileApp"
          }).then(a =>{
            this.generalProvider.logErrors().then(res =>{
              if(res){
                return true;
              }
              else{
                return false;
              }
            });
            this.generalProvider.sendErrorViaEmail().then(res =>{
              if(res){
                return true;
              }
              else{
                return false;
              }
            });
          });
        });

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
            this.generalProvider.getServerIncremental().then(time =>{
              this.logProvider.addError({
                error:error,
                date: time,
                userId:this.user.id,
                page:"CardsPage",
                function:"deleteCard L102",
                module:"mobileApp"
              }).then(a =>{
                this.generalProvider.logErrors().then(res =>{
                  if(res){
                    return true;
                  }
                  else{
                    return false;
                  }
                });
                this.generalProvider.sendErrorViaEmail().then(res =>{
                  if(res){
                    return true;
                  }
                  else{
                    return false;
                  }
                });
              });
            });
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