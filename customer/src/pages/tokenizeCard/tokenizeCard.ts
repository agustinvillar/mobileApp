import { FormGroup, FormBuilder, FormControl, Validators, AbstractControl, ValidatorFn } from '@angular/forms';
import { Component } from '@angular/core';
import { NavController, AlertController, NavParams, LoadingController, ViewController, Platform } from 'ionic-angular';
import { User } from "../../models/user";
import { ReviewStorePage } from '../reviewStore/reviewStore';
import { TableOpening } from "../../models/tableOpening";
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { PaymentProvider } from '../../providers/payment/payment';
import { BrMaskerIonicServices3 } from 'brmasker-ionic-3';
import { TableProvider } from '../../providers/table/table';
import { UserProvider } from '../../providers/user/user';
import { HomePage } from '../home/home';
import swal from 'sweetalert2';
import { GeneralProvider } from '../../providers/API/general/general';
import { LogProvider } from '../../providers/log/log';
import { MercadoPagoPublicKey } from '../../providers/constants';
declare var Mercadopago: any;

export const enum Action {
  PAY_TAKEAWAY, PAY_TABLEOPENING, ADD_CARD
}

@Component({
  selector: 'page-tokenizeCard',
  templateUrl: 'tokenizeCard.html'
})
@Injectable()
export class TokenizeCardPage {
  isEditing = false;
  address: any;
  store: any;
  table: any;
  user: User;
  tableOpening: TableOpening;
  totalToPay = 0;
  cardNumber: number;
  cardOwner: string;
  cardExpires: string;
  cardCCV: number;
  isFlipped: boolean = false;
  creditCardForm: FormGroup;
  validationMessages: any;
  ht: any;
  documents: any;
  payment_methods: any;
  payment_method: any;
  month: number;
  year: number;
  docType: any;
  docNumber: string;
  tableOpeningId: any;
  propina: any;
  offerCupon: any;
  cuotas: number;
  takeAwayOpening: any;
  type: Action;

  constructor(public nav: NavController, public navParams: NavParams, public userProvider: UserProvider,
    public tableProvider: TableProvider, public formBuilder: FormBuilder,
    public brMasker: BrMaskerIonicServices3, public alertCtrl: AlertController, public http: HttpClient,
    public paymentProvider: PaymentProvider, public loadingCtrl: LoadingController, private viewCtrl: ViewController,
    public generalProvider: GeneralProvider, public logProvider: LogProvider, public platform: Platform) {
      platform.registerBackButtonAction(() =>{
        this.nav.pop();
      })
    this.cuotas = 1;
    this.userProvider.getCurrent().subscribe(user => {
      this.user = user;
    });
    this.type = this.navParams.get('type');
    this.store = this.navParams.get('store');
    this.propina = this.navParams.get('propina');
    this.offerCupon = this.navParams.get('cupon');
    this.tableOpeningId = this.navParams.get('tableOpeningId');
    this.takeAwayOpening = this.navParams.get('takeAwayOpening');

    let onlyNumbers: RegExp = /^[0-9]+$/;
    let ccvPattern: RegExp = /^[0-9]{3,4}$/;
    let cardOwnerPattern: RegExp = /^[a-zA-Z ]+$/;
    let cardNumberPattern: RegExp = /^[0-9]{1,19}$/;
    let expiresPattern: RegExp = /^(0?[1-9]|1[012])\/[0-9]{2}$/;

    this.creditCardForm = formBuilder.group({
      cardNumber: new FormControl('', Validators.compose([Validators.required, Validators.pattern(cardNumberPattern), this.isCardNumberOk()])),
      cardOwner: new FormControl('', Validators.compose([Validators.required, Validators.minLength(5), Validators.maxLength(30), Validators.pattern(cardOwnerPattern)])),
      cardExpires: new FormControl('', Validators.compose([Validators.required, Validators.pattern(expiresPattern), this.isYearOfExpiredOk()])),
      cardCCV: new FormControl('', Validators.compose([Validators.required, Validators.pattern(ccvPattern)])),
      documentType: new FormControl('', Validators.compose([Validators.required])),
      docNumber: new FormControl('', Validators.compose([Validators.required, Validators.pattern(onlyNumbers)]))
    });
    this.validationMessages = {
      'cardNumber': [
        { type: 'required', message: 'Numero de tarjeta requerido' },
        { type: 'pattern', message: 'Numero de tarjeta inválido' }
      ],
      'cardOwner' : [
        { type: 'required', message: 'Ingrese un nombre de titular' },
        { type: 'minlength', message: 'El nombre del titular no puede ser menor a 5 caracteres' },
        { type: 'maxlength', message: 'Nombre de titular demasiado largo, ingrese menos de 30 caracteres' },
        { type: 'pattern', message: 'El nombre de titular no puede contener números' }
      ],
      'cardExpires' : [
        { type: 'required', message: 'Ingrese fecha de vencimiento de la tarjeta' },
      ],
      'cardCCV' : [
        { type: 'required', message: 'Codigo de Seguridad de la Tarjeta Requerido' },
        { type: 'pattern', message: 'Codigo de Seguridad Invalido' }
      ],
      'documentType' : [
        { type: 'required', message: 'Por favor, ingrese un tipo de documento' }
      ],
      'docNumber' : [
        { type: 'required', message: 'Ingrese un número de documento' },
        { type: 'pattern', message: 'Número de documento debe incluir solo números' }
      ]
    }
    this.initializeItems();
  }
  initializeItems() {
    this.getIdentificationsTypes();
    this.payment_methods = [];
  }
  //algorith that checks if is a valid credit card.
  isLuhnAlgorithm(creditCard) {
    var lastDigit;
    var result = 0;
    var aux = 0;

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
    return (control: AbstractControl): { [key: string]: any } => {

      let date: string = control.value;
      let year: number = parseInt(date[3] + date[4]);
      let currentYear: number = parseInt(new Date().getFullYear().toString().substr(-2));

      return year >= currentYear ? null : { 'year': 'Invalid year' };
    };
  }

  //this function is used in formControl
  isCardNumberOk(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } => {
      //returns null if is valid
      return this.isLuhnAlgorithm(control.value) ? null : { 'luhn': 'Invalid credit card' };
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
    return this.creditCardForm.controls.cardNumber.value;
  }
  getCardExpires() {
    return this.creditCardForm.controls.cardExpires.value;
  }
  getCardCCV() {
    return this.creditCardForm.controls.cardCCV.value;
  }

  validateForm() {
    let controls = this.creditCardForm.controls;
    if (this.creditCardForm.valid) {
      this.cardNumber = controls.cardNumber.value;
      this.cardOwner = controls.cardOwner.value;
      this.cardCCV = controls.cardCCV.value;
      this.cardExpires = controls.cardExpires.value;
      this.month = parseInt(this.cardExpires.substr(0, 2));
      this.year = parseInt(this.cardExpires.substr(3, 5)) + 2000;
      this.docType = controls.documentType.value.id;
      this.docNumber = controls.docNumber.value;
    }
    else{
      if(!controls.cardNumber.valid)
        throw 'Número de Tarjeta no Válido';
      else if(!controls.cardOwner.valid)
        throw 'Nombre del Titular no Válido';
      else if(!controls.cardCCV.valid)
        throw 'Código de Seguridad no Válido';
      else if(!controls.cardExpires.valid)
        throw 'Fecha de Expiración no Válida';
      else if(!controls.documentType.valid)
        throw 'Ingrese un tipo de documento';
      else if(!controls.docNumber.valid)
        throw 'Número de Documento no Válido';
      else
        throw 'Tarjeta no válida, revise los datos';
    }
  }

  feedback(store) {
    this.nav.setRoot(ReviewStorePage, { store: store });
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
    let queryParam = { public_key: MercadoPagoPublicKey };

    //Make the API call to get the documents type
    this.http.get(url, { params: queryParam })
      .subscribe(documents => { this.documents = documents },
        error => { });
  }

  handleSubmit() {
    let loading = this.loadingCtrl.create({
      content: 'Procesando...'
    });
    loading.present().then(() =>{
      this.platform.registerBackButtonAction(() =>{

      });
    });
    try {
      this.validateForm();
    } catch (error) {
      let alert = this.alertCtrl.create({
        message: error,
        buttons: ['OK']
      });
      loading.dismiss();
      this.platform.registerBackButtonAction(() =>{
        alert.dismiss();
      });
      alert.onDidDismiss(() =>{
        this.platform.registerBackButtonAction(() =>{
          this.nav.pop();
        })
      })
      return alert.present();
    }
    let form = document.querySelector('#pay');

    Mercadopago.setPublishableKey(MercadoPagoPublicKey);

    setTimeout(() => {
      Mercadopago.createToken(form, (status, response) => {
        if (status == 200) {
          if (this.type === Action.ADD_CARD) {
            this.paymentProvider.saveCard(response.id, this.user.email, this.user.id).then(response => {
              loading.dismiss();
              swal({
                title: 'Tarjeta guardada',
                text: 'Se guardó la tarjeta correctamente.',
                type: 'success',
                showConfirmButton: true,
                onClose: () => {
                  this.viewCtrl.dismiss();
                }
              }).then(a =>{
                this.platform.registerBackButtonAction(() =>{
                  this.viewCtrl.dismiss();
                  this.viewCtrl.onDidDismiss(() =>{
                    this.platform.registerBackButtonAction(() =>{
                      this.nav.pop();
                    })
                  })
                });
              });
            }).catch(error => {
              this.generalProvider.getServerIncremental().then(time =>{
                let errors = {
                  error: error,
                  date: time,
                  userId:this.user.email,
                  page:"TokenizeCardPage",
                  function:"handleSubmit L279",
                  module:"mobileApp"
                }
                this.logProvider.addError(
                  errors
                )
                  this.generalProvider.logErrors(errors).then(res =>{
                      return true;
                  });
                  this.generalProvider.sendErrorViaEmail(errors);
                });
              loading.dismiss();
              swal({
                title: 'Ops...',
                text: 'Ocurrio un error al guardar la tarjeta.',
                type: 'error',
                showConfirmButton: true,
                onClose: () => {
                  this.viewCtrl.dismiss();
                }
              }).then(a =>{
                this.platform.registerBackButtonAction(() =>{
                  this.viewCtrl.dismiss();
                  this.viewCtrl.onDidDismiss(() =>{
                    this.platform.registerBackButtonAction(() =>{
                      this.nav.pop();
                    })
                  })
                });
              });
            });
          }

        } else {
          if (this.type !== Action.ADD_CARD) {
            loading.dismiss();
            this.viewCtrl.dismiss({ Payment: false, Error: response });
          }
        }
      });
    }, 1000);
  }

  setPaymentMethodInfo(status, response) {
    if (status >= 200 && status < 400)
      this.payment_methods = response;
    if (this.payment_methods && this.payment_methods.length == 1)
      this.payment_method = this.payment_methods[0].id;
  }
  getPaymentMethod(bin) {
    Mercadopago.setPublishableKey(MercadoPagoPublicKey);
    Mercadopago.getPaymentMethod({
      "bin": bin
    }, this.setPaymentMethodInfo.bind(this));
  }
  handleCardNumber() {
    let cardNumber = this.creditCardForm.controls.cardNumber.value;
    if (cardNumber.length == 6)
      this.getPaymentMethod(cardNumber);
    else if (cardNumber.length < 6)
      this.payment_methods = [];
  }
  docTypeChange() {
    let doctype = this.creditCardForm.controls.documentType.value.id;
    document.getElementById('docType').innerHTML = `<option value='${doctype}' selected='selected'>${doctype}</option>`;;
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }
}