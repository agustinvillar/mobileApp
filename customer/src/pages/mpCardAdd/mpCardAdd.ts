import { MercadoPagoProvider } from '../../providers/mercado-pago/mercado-pago';
import { MERCADOPAGO_PUBLICKEY, API_URL, HTTP_RESPONSE_200 } from '../../providers/constants';
import { FormGroup, FormBuilder, FormControl, Validators, AbstractControl, ValidatorFn } from '@angular/forms';
import { Component } from '@angular/core';
import { NavController, NavParams, ViewController, Platform } from 'ionic-angular';
import { User } from "../../models/user";
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { UserProvider } from '../../providers/user/user';
import { HomePage } from '../home/home';
import { GeneralProvider } from '../../providers/API/general/general';
import { LogProvider } from '../../providers/log/log';
import { ErrorLog } from '../../models/ErrorLog';
import { SwalProvider } from '../../providers/swal/swal';
import moment from 'moment';
import { LoadingProvider } from '../../providers/loading/loading';
import { AddCardPage } from '../abstracts/addCard';
import { Card } from '../../models/card';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { PaymentProvider } from '../../providers/payment/payment';
import { CREDIT_CARD_ERROR } from '../../providers/messages';
import { Locals, LogEvents, Views } from '../../providers/enums';
import { StorageProvider } from '../../providers/storage/storage';
declare var Mercadopago: any;

@Component({
  selector: 'page-mpCardAdd',
  templateUrl: 'mpCardAdd.html'
})
@Injectable()
export class MercadoPagoAddCardPage extends AddCardPage {
  user: User;
  cardNumber: number;
  cardOwner: string;
  cardExpires: string;
  cardCCV: number;
  isFlipped: boolean = false;
  creditCardForm: FormGroup;
  validationMessages: any;
  documents: any;
  payment_methods: any;
  payment_method: any;
  month: number;
  year: number;
  docType: any;
  docNumber: string;
  customYearValues: Array < number > ;
  eventListener: EventListener;
  constructor(
      public storage: StorageProvider, public nav: NavController, public navParams: NavParams, public userProvider: UserProvider, public logProvider: LogProvider,
      public formBuilder: FormBuilder, private swalProvider: SwalProvider, protected viewCtrl: ViewController, public http: HttpClient,
      public mercadoPagoProvider: MercadoPagoProvider, public loadingProvider: LoadingProvider, public generalProvider: GeneralProvider,
      public platform: Platform, protected analyticsProvider: AnalyticsProvider, private paymentProvider: PaymentProvider
  ) {
      super(viewCtrl, loadingProvider, analyticsProvider);
      platform.registerBackButtonAction(() => {
          if (this.nav.canGoBack()) {
              this.nav.pop();
          }
      })
      this.analyticsProvider.trackPage(Views.MP_ADD_CARD);
      this.userProvider.getCurrent().subscribe(user => {
          this.user = user;
      });
      let onlyNumbers: RegExp = /^[0-9]+$/;
      let ccvPattern: RegExp = /^[0-9]{3,4}$/;
      let cardOwnerPattern: RegExp = /^[a-zA-Z ]+$/;
      let cardNumberPattern: RegExp = /^(([0-9]{4}-){3}[0-9]{3,4})$/;
      this.creditCardForm = formBuilder.group({
          cardNumber: new FormControl('', Validators.compose([Validators.required, Validators.pattern(cardNumberPattern), this.isCardNumberOk()])),
          cardOwner: new FormControl('', Validators.compose([Validators.required, Validators.minLength(5), Validators.maxLength(30), Validators.pattern(cardOwnerPattern)])),
          cardExpires: new FormControl('', Validators.compose([Validators.required, this.isYearOfExpiredOk()])),
          cardCCV: new FormControl('', Validators.compose([Validators.required, Validators.pattern(ccvPattern)])),
          documentType: new FormControl('', Validators.compose([Validators.required])),
          docNumber: new FormControl('', Validators.compose([Validators.required, Validators.pattern(onlyNumbers)]))
      });
      this.validationMessages = {
          'cardNumber': [{
                  type: 'required',
                  message: 'Numero de tarjeta requerido'
              },
              {
                  type: 'pattern',
                  message: 'Numero de tarjeta inválido'
              },
              {
                  type: 'luhn',
                  message: 'La tarjeta ingresada no es una tarjeta válida'
              }
          ],
          'cardOwner': [{
                  type: 'required',
                  message: 'Ingrese un nombre de titular'
              },
              {
                  type: 'minlength',
                  message: 'El nombre del titular no puede ser menor a 5 caracteres'
              },
              {
                  type: 'maxlength',
                  message: 'Nombre de titular demasiado largo, ingrese menos de 30 caracteres'
              },
              {
                  type: 'pattern',
                  message: 'El nombre de titular no puede contener números'
              }
          ],
          'cardExpires': [{
              type: 'required',
              message: 'Ingrese fecha de vencimiento de la tarjeta'
          }, ],
          'cardCCV': [{
                  type: 'required',
                  message: 'Codigo de Seguridad de la Tarjeta Requerido'
              },
              {
                  type: 'pattern',
                  message: 'Codigo de Seguridad Invalido'
              }
          ],
          'documentType': [{
              type: 'required',
              message: 'Por favor, ingrese un tipo de documento'
          }],
          'docNumber': [{
                  type: 'required',
                  message: 'Ingrese un número de documento'
              },
              {
                  type: 'pattern',
                  message: 'Número de documento debe incluir solo números'
              }
          ]
      }
      this.initializeItems();
      this.eventListener = this.callback.bind(this);
      window.addEventListener('message', this.eventListener);
  }
  initializeItems() {
      this.getIdentificationsTypes();
      this.payment_methods = [];
      this.initializeYears();
  }
  private initializeYears() {
      this.customYearValues = new Array < number > ();
      for (let i = 0; i < 30; i++) {
          this.customYearValues.push(moment().add(i, 'years').year());
      }
  }
  //algorith that checks if is a valid credit card.
  isLuhnAlgorithm(creditCard) {
      var lastDigit;
      var result = 0;
      var aux = 0;
      creditCard = this.normalizeCardNumber(creditCard);
      lastDigit = parseInt(creditCard[creditCard.length - 1]);
      for (let i = creditCard.length - 2; i >= 0; i -= 2) {
          aux = parseInt(creditCard[i]) * 2;
          if (aux >= 10)
              aux = 1 + (aux % 10);
          result += aux;
      }
      for (let i = creditCard.length - 3; i >= 0; i -= 2) {
          aux = parseInt(creditCard[i]);
          result += aux;
      }
      result = (result * 9) % 10;
      return result == lastDigit;
  }
  //this function is used in formControl to validate the year 
  //on inputs users is a valid year
  isYearOfExpiredOk(): ValidatorFn {
      return (control: AbstractControl): {
          [key: string]: any
      } => {
          let date: string = control.value;
          let year: number = parseInt(date[0] + date[3]);
          let currentYear: number = parseInt(new Date().getFullYear().toString().substr(-2));
          return year >= currentYear ? null : {
              'year': 'Invalid year'
          };
      };
  }
  //this function is used in formControl
  isCardNumberOk(): ValidatorFn {
      return (control: AbstractControl): {
          [key: string]: any
      } => {
          //returns null if is valid
          return this.isLuhnAlgorithm(control.value) ? null : {
              'luhn': 'Invalid credit card'
          };
      };
  }
  isAmericanExpress() {
      let american: RegExp = /^3[47][0-9]{13}$/;
      return american.test(this.getCardNumber());
  }
  isDinners() {
      let dinners: RegExp = /^3(?:0[0-5]|[68][0-9])[0-9]{11}$/;
      return dinners.test(this.getCardNumber());
  }
  isVisa() {
      let visaPatter: RegExp = /^4[0-9]{12}(?:[0-9]{3})?$/;
      return visaPatter.test(this.getCardNumber());
  }
  isMasterCard() {
      let masterCardPatter: RegExp = /^(?:5[1-5][0-9]{2}|222[1-9]|22[3-9][0-9]|2[3-6][0-9]{2}|27[01][0-9]|2720)[0-9]{12}$/;
      return masterCardPatter.test(this.getCardNumber());
  }
  isControlOk(name: string, typeError: string) {
      let frmControl: AbstractControl = this.creditCardForm.get(name);
      return !frmControl.hasError(typeError);
  }
  wasTouched(name: string) {
      let frmControl: AbstractControl = this.creditCardForm.get(name);
      return frmControl.touched;
  }
  getCardOwner() {
      return this.creditCardForm.controls.cardOwner.value;
  }
  getCardNumber() {
      return this.normalizeCardNumber(this.creditCardForm.controls.cardNumber.value);
  }
  normalizeCardNumber(number: string): string {
      let numb: string = "";
      for (let i = 0; i < number.length; i++) {
          if (number.charAt(i) != "-")
              numb += number.charAt(i);
      }
      return numb
  }
  getFormattedCardNumber() {
      return this.getCardNumber().replace(/(\d{4})/g, '$1 ').replace(/(^\s+|\s+$)/, '');
  }
  getCardExpires() {
      return this.creditCardForm.controls.cardExpires.value;
  }
  getCardCCV() {
      return this.creditCardForm.controls.cardCCV.value;
  }
  backToStart() {
      this.nav.setRoot(HomePage);
  }
  changeSide() {
      this.isFlipped = !this.isFlipped;
  }
  handleBackFocus() {
      if (!this.isFlipped) {
          this.changeSide();
      }
  }
  handleFrontFocus() {
      if (this.isFlipped) {
          this.changeSide();
      }
  }
  getIdentificationsTypes() {
      this.documents = [];
      let url = 'https://api.mercadopago.com/v1/identification_types';
      let queryParam = {
          public_key: MERCADOPAGO_PUBLICKEY
      };
      //Make the API call to get the documents type
      this.http.get(url, {
              params: queryParam
          })
          .subscribe(documents => {
                  this.documents = documents
              },
              error => {});
  }
  /**
   * Get type error
   * @param controlErrors 
   * @returns 
   */
  getError = async (controlErrors) => {
      let error = '';
      let i = 0;
      Object.keys(controlErrors).forEach(keyError => {
          if (i == 0) {
              error = keyError;
          }
          i++;
      });
      return error;
  }
  /**
   * Get error message
   * @param input 
   * @param type 
   * @returns 
   */
  getMessage = async (input, type) => {
      let message = '';
      this.validationMessages[input].map((item) => {
          if (item.type == type) {
              message = item.message;
          }
      })
      return message;
  }
  async handleSubmit() {
      if (!this.creditCardForm.valid) {
          if (!this.creditCardForm.controls.documentType.valid) {
              const type = await this.getError(this.creditCardForm.controls.documentType.errors);
              const message = await this.getMessage('documentType', type);
              this.swalProvider.showInfo(message, 'error');
              return false;
          } else if (!this.creditCardForm.controls.docNumber.valid) {
              const type = await this.getError(this.creditCardForm.controls.docNumber.errors);
              const message = await this.getMessage('docNumber', type);
              this.swalProvider.showInfo(message, 'error');
              return false;
          } else if (!this.creditCardForm.controls.cardNumber.valid) {
              const type = await this.getError(this.creditCardForm.controls.cardNumber.errors);
              const message = await this.getMessage('cardNumber', type);
              this.swalProvider.showInfo(message, 'error');
              return false;
          } else if (!this.creditCardForm.controls.cardOwner.valid) {
              const type = await this.getError(this.creditCardForm.controls.cardOwner.errors);
              const message = await this.getMessage('cardOwner', type);
              this.swalProvider.showInfo(message, 'error');
              return false;
          } else if (!this.creditCardForm.controls.cardExpires.valid) {
              const type = await this.getError(this.creditCardForm.controls.cardExpires.errors);
              const message = await this.getMessage('cardExpires', type);
              this.swalProvider.showInfo(message, 'error');
              return false;
          } else if (!this.creditCardForm.controls.cardCCV.valid) {
              const type = await this.getError(this.creditCardForm.controls.cardCCV.errors);
              const message = await this.getMessage('cardCCV', type);
              this.swalProvider.showInfo(message, 'error');
              return false;
          } else {
              this.swalProvider.showInfo(CREDIT_CARD_ERROR, 'error');
              return false;
          }
      }
      this.mapValues();
      this.loadingProvider.present();
      const url = API_URL + `MercadoPago/AddCard?cardNumber=${this.cardNumber}&` +
          `securityCode=${this.cardCCV}&cardExpirationMonth=${this.month}&cardExpirationYear=${this.year}&` +
          `cardholderName=${this.cardOwner}&docNumber=${this.docNumber}&docType=${this.docType}&` +
          `paymentMethod=${this.payment_method}`;
      document.getElementById('addcard').setAttribute('src', url);
  }
  callback(msg: MessageEvent) {
      const response_ = JSON.parse(msg.data);
      const status = response_.status;
      const response = response_.response;
      if (response_.type != 'MP') return;
      window.removeEventListener('message', this.eventListener);
      if (status == HTTP_RESPONSE_200) {
          this.mercadoPagoProvider.saveCard(response.id).then(() => {
              this.storage.set(Locals.ADD_CARD, 1);
              const timeout = setTimeout(() => {
                  this.finish();
                  clearTimeout(timeout);
              }, 4000);
          }).catch(e => {
              this.storage.clearItem(Locals.ADD_CARD);
              this.storage.clearItem(Locals.CREDIT_CARDS_MP);
              this.analyticsProvider.logEvent(LogEvents.ERROR_ADD_CREDIT_CARD_MP);
              const error: ErrorLog = {
                  error: JSON.stringify(e),
                  userId: this.user.email,
                  page: "AddCardMercadoPago",
                  function: "handleSubmit L279",
                  module: "mobileApp"
              }
              this.logProvider.addError(error)
              this.logProvider.logErrors(error);
              this.logProvider.sendErrorViaEmail(error);
              this.dispose();
              this.swalProvider.showInfo(CREDIT_CARD_ERROR, 'error');
          });
      } else {
          this.paymentProvider.getApiMessages(response.cause.map((data) => data.code)).then(resp => {
              this.loadingProvider.dismiss();
              this.swalProvider.showInfo(resp.join("<br>"), 'error');
              /**
               * reset button form
               */
              this.eventListener = this.callback.bind(this);
              window.addEventListener('message', this.eventListener);
          }).catch(() => {
              this.storage.clearItem(Locals.ADD_CARD);
              this.storage.clearItem(Locals.CREDIT_CARDS_MP);
              this.dispose();
              this.swalProvider.showInfo(CREDIT_CARD_ERROR, 'error');
          });
      }
  }
  setPaymentMethodInfo(status, response) {
      if (status >= 200 && status < 400)
          this.payment_methods = response;
      if (this.payment_methods && this.payment_methods.length == 1)
          this.payment_method = this.payment_methods[0].id;
  }
  getPaymentMethod(bin) {
      Mercadopago.setPublishableKey(MERCADOPAGO_PUBLICKEY);
      Mercadopago.getPaymentMethod({
          "bin": bin
      }, this.setPaymentMethodInfo.bind(this));
  }
  handleCardNumber() {
      let cardNumber = this.creditCardForm.controls.cardNumber.value;
      if (cardNumber.length == 19) {
          cardNumber = this.normalizeCardNumber(cardNumber);
          this.getPaymentMethod(cardNumber);
      } else if (cardNumber.length < 19)
          this.payment_methods = [];
  }
  docTypeChange() {
      let doctype = this.creditCardForm.controls.documentType.value.id;
      document.getElementById('docType').innerHTML = `<option value='${doctype}' selected='selected'>${doctype}</option>`;;
  }
  getCards(): Promise < Card[] > {
      return this.paymentProvider.getCards();
  }
  mapValues() {
      const controls = this.creditCardForm.controls;
      this.cardNumber = parseInt(this.getCardNumber());
      this.cardOwner = controls.cardOwner.value;
      this.cardCCV = controls.cardCCV.value;
      this.cardExpires = this.changeExpireDateformat(controls.cardExpires.value);
      this.year = parseInt(this.cardExpires.substr(-2, 2));
      this.month = parseInt(this.cardExpires.substr(0, 4));
      this.docType = controls.documentType.value.id;
      this.docNumber = controls.docNumber.value;
  }
  changeExpireDateformat(date: string): string {
      let ret: string = date.substr(-2, 2);
      ret += "/" + date.substr(2, 2);
      return ret;
  }
}