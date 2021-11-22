import { Injectable } from '@angular/core';
import Swal, { SweetAlertResult, SweetAlertType } from 'sweetalert2';
import { Store } from '../../models/store';
import { OfferCupon } from '../../models/offerCupon';
import { ERROR_STORE_IS_EDITING } from '../errors';
import moment from 'moment';
import {
  USER_IS_PAYING_FOR_YOU,
  WAITING_STORE_PAYMENT_CONFIRMATION1,
  WAITING_STORE_PAYMENT_CONFIRMATION2,
} from '../messages';
import { Events, Platform } from 'ionic-angular';

type LineStyle = 'normal' | 'bold';
type TextLine = { text: string; style: LineStyle };
@Injectable()
export class SwalProvider {
  private swalInProgress: boolean = false;
  private cashSwal: boolean = false;
  private paidByOtherSwal: boolean = false;

  constructor(public platform: Platform, public events: Events) {}

  cancelCash() {
    if (this.cashSwal && !this.paidByOtherSwal) {
      Swal.clickCancel();
      this.cashSwal = false;
    }
  }

  cancelPaidByOtherSwal() {
    if (!this.cashSwal && this.paidByOtherSwal) {
      Swal.clickCancel();
      this.paidByOtherSwal = false;
    }
  }

  showBlockingCashSwal() {
    if (!this.cashSwal) {
      this.cashSwal = true;
      this.paidByOtherSwal = false;
      return this.showBlockingSwal({
        content:
          WAITING_STORE_PAYMENT_CONFIRMATION1 +
          '<br><br>' +
          WAITING_STORE_PAYMENT_CONFIRMATION2.fontsize(1),
        type: 'warning',
      });
    }
    return null;
  }

  showBlockingPaidByOtherSwal() {
    if (!this.paidByOtherSwal) {
      this.cashSwal = false;
      this.paidByOtherSwal = true;
      return this.showBlockingSwal({
        content: USER_IS_PAYING_FOR_YOU,
        icon: 'waiting_icon.svg',
      });
    }
    return null;
  }

  showGeneric(data: {
    title: string;
    lines?: string[];
    type: string;
    options: any;
  }) {
    if (this.swalInProgress) return;

    let text = data.title;
    if (data.lines) {
      if (data.title) text = `<b>${data.title}</b>`;
      if (data.lines) {
        data.lines.forEach((line) => {
          text += `<p class="text-medium">${line}</p>`;
        });
      }
    }

    return Swal.fire({
      html: this.getInfoHtml(text, data.type),
      ...data.options,
    });
  }

  async showCashSwal() {
    return new Promise<SweetAlertResult>((resolve) => {
      this.swalInProgress = true;
      if (!this.cashSwal) {
        this.cashSwal = true;
        this.paidByOtherSwal = false;
        return Swal.fire({
          html: `<div class='swal-container'>
                  <ion-row class='swal-img'>
                    <ion-col><img src='assets/icon/waiting_icon.svg'></ion-col>
                  </ion-row>
                  <ion-row class='swal-header'>
                    <ion-col>${
                      WAITING_STORE_PAYMENT_CONFIRMATION1 +
                      '<br><br>' +
                      WAITING_STORE_PAYMENT_CONFIRMATION2.fontsize(1)
                    }</ion-col>
                  </ion-row>
                </div>`,
          showCancelButton: true,
          cancelButtonText: 'cancelar',
          customClass: {
            cancelButton: 'primary-cancel-button',
          },
          buttonsStyling: false,
          showConfirmButton: false,
          allowOutsideClick: false,
          allowEnterKey: false,
          allowEscapeKey: false,
          focusConfirm: false,
          focusCancel: false,
          onOpen: () => {
            this.events.subscribe('closeCashSwal', () => {
              Swal.close();
              this.swalInProgress = false;
              this.cashSwal = false;
            });
          },
          onClose: () => {
            this.swalInProgress = false;
            this.cashSwal = false;
          },
        }).then((result) => {
          resolve(result);
        });
      }
    });
  }

  showBlockingSwal(data: {
    content: string;
    type?: string;
    icon?: string;
    confirmButtonText?: string;
    timer?: number;
    customClass?: string;
  }) {
    this.swalInProgress = true;
    let options = {
      showConfirmButton: data.confirmButtonText ? true : false,
      confirmButtonText: data.confirmButtonText,
      showCancelButton: false,
      showCloseButton: false,
      allowOutsideClick: false,
      allowEnterKey: false,
      allowEscapeKey: false,
      focusConfirm: false,
      focusCancel: false,
      onClose: () => {
        this.swalInProgress = false;
      },
    };
    if (data.timer) {
      options['timer'] = data.timer;
    }
    if (data.customClass) {
      options['customClass'] = data.customClass;
    }

    return Swal.fire({
      html: this.getInfoHtml(data.content, data.type, data.icon),
      ...options,
    });
  }

  show(
    content: string,
    options?: {
      timer?: any;
      title?: string;
      showCancelButton?: any;
      showConfirmButton?: any;
      cancelButtonText?: string;
      confirmButtonText?: string;
      allowOutsideClick?: boolean;
      allowEscapeKey?: boolean;
      allowEnterKey?: boolean;
      showCloseButton?: boolean;
      customClass?: string;
      type?: SweetAlertType;
    }
  ) {
    if (this.swalInProgress) return;

    if (!options) {
      options = {};
    }
    return Swal.fire({
      html: content,
      timer: options.timer,
      title: options.title,
      showCancelButton: options.showCancelButton,
      showConfirmButton: options.showConfirmButton,
      cancelButtonText: options.cancelButtonText,
      confirmButtonText: options.confirmButtonText,
      allowOutsideClick: options.allowOutsideClick,
      allowEscapeKey: options.allowEscapeKey,
      allowEnterKey: options.allowEnterKey,
      showCloseButton: options.showCloseButton,
      customClass: {
        container: options.customClass,
      },
      focusConfirm: false,
      focusCancel: false,
    });
  }

  showInfo(
    content: string,
    type: string,
    timer: any = false,
    confirmButton: boolean = true,
    customClass: string = ''
  ) {
    return this.show(this.getInfoHtml(content, type), {
      timer: timer,
      showConfirmButton: confirmButton,
      confirmButtonText: 'volver',
      customClass: customClass,
      allowOutsideClick: false,
      allowEnterKey: false,
      allowEscapeKey: false,
    });
  }

  showOrder(
    content: string,
    type: string,
    timer: any = false,
    confirmButton: boolean = true,
    customClass: string = ''
  ) {
    return this.show(this.getInfoHtml(content, type), {
      timer: timer,
      showConfirmButton: confirmButton,
      confirmButtonText: 'aceptar',
      customClass: customClass,
      allowOutsideClick: false,
      allowEnterKey: false,
      allowEscapeKey: false,
    });
  }

  showNotification(msg: string, type: string, options: any) {
    options.showConfirmButton = true;
    return this.show(this.getNotificationHtml(msg, type), ...options);
  }

  showCopyPaste(title: string, content: string) {
    if (this.swalInProgress) return;

    return Swal.fire({
      html: this.getCopyPasteHtml(title, content),
      showConfirmButton: false,
      showCancelButton: true,
      cancelButtonText: 'volver',
    });
  }

  showClearCart() {
    return this.showGeneric({
      title: `se eliminarán sus pedidos`,
      lines: [`si sales de esta pantalla tus pedidos serán eliminados`],
      type: 'warning',
      options: {
        showCancelButton: true,
        confirmButtonText: 'eliminar pedidos',
        cancelButtonText: 'volver',
      },
    });
  }

  showClearCartEnter() {
    return this.showGeneric({
      title: `tienes pedidos en tu carrito`,
      lines: [`de proseguir tus pedidos serán eliminados`],
      type: 'warning',
      options: {
        showCancelButton: true,
        confirmButtonText: 'eliminar pedidos',
        cancelButtonText: 'volver',
      },
    });
  }

  showActivateLocation(showCancelButton = true) {
    if (this.platform.is('ios')) return; //hotfix: dont show on ios
    return Swal.fire({
      html: this.getLocationHtml(
        'Activar localización',
        'Para usar menoo correctamente, necesitamos que nos des acceso a tu ubicación.',
        'De esta manera podemos mostrarte restaurantes cercanos a tí!'
      ),
      showCancelButton: showCancelButton,
      confirmButtonText: 'Activar',
    });
  }

  async showCardAddInfo() {
    return Swal.fire({
      html: this.getCardWarningHtml({
        icon: 'add-card-info',
        title: 'Datos de tarjeta',
        lines: [
          {
            text: 'Para un futuro pedido puede ser que le pidamos llenar nuevamente los datos.',
            style: 'normal',
          },
          {
            text: 'Toda información ingresada cuenta con la máxima seguridad.',
            style: 'bold',
          },
          { text: 'Lamentamos la molestia.', style: 'normal' },
        ],
      }),
      showConfirmButton: true,
      confirmButtonText: 'entendido',
    });
  }

  async showCardAddError() {
    return Swal.fire({
      html: this.getCardWarningHtml({
        icon: 'add-card-error',
        title: 'Falta tarjeta',
        lines: [
          {
            text: 'Aún no tienes tarjetas asociadas a tu cuenta para poder pagar el pedido.',
            style: 'normal',
          },
          {
            text: 'Agrega una tarjeta.<br>Toda información agregada cuenta con la máxima seguridad',
            style: 'bold',
          },
        ],
      }),
      showConfirmButton: true,
      confirmButtonText: 'agregar tarjeta',
    });
  }


  async showCutlery(price) {
    return Swal.fire({
      html: this.getCardWarningHtml({
        icon: 'add-card-error',
        title: 'Este restaurante cobra por cubiertos',
        lines: [
          {
            text: `El costo por cubierto en este restaurante es de <span>$${price}</span>`,
            style: 'normal',
          },
        ],
      }),
      showConfirmButton: true,
      confirmButtonText: 'Entendido',
    });
  }

  showStoreInfo(store: Store, openText: string) {
    return this.show(this.getStoreInfoHtml(store, openText), {
      customClass: 'swal-bottom',
      showConfirmButton: true,
      confirmButtonText: 'Ir al perfil',
      showCloseButton: true,
      showCancelButton: true,
      cancelButtonText: 'Cómo llegar',
      allowOutsideClick: true,
    });
  }

  showBookingConfirm(
    displayedDate: string,
    selectedHour: string,
    customerNumber: number
  ) {
    return this.show(
      this.getBookingConfirmHtml(displayedDate, selectedHour, customerNumber),
      {
        showConfirmButton: true,
        showCancelButton: true,
        confirmButtonText: 'crear reserva',
        cancelButtonText: 'cancelar',
      }
    );
  }

  showRemoveCouponConfirm() {
    return this.showGeneric({
      title: '¿Desea quitar el cupón?',
      type: 'question',
      options: {
        showCancelButton: true,
        confirmButtonText: 'quitar cupón',
        cancelButtonText: 'cancelar',
      },
    });
  }

  showCouponDescription(cupon: OfferCupon) {
    return this.show(this.getCouponDescriptionHtml(cupon), {
      showConfirmButton: true,
      confirmButtonText: 'volver',
    });
  }

  showIsEditingError() {
    return this.showInfo(ERROR_STORE_IS_EDITING, 'error');
  }

  private getInfoHtml(content: string, type: string, icon?: string) {
    const file = type ? `img/${this.getTypeImg(type)}` : `icon/${icon}`;

    return `<div class='swal-container'>
              <ion-row class='swal-img'>
                <ion-col><img src='assets/${file}'></ion-col>
              </ion-row>
              <ion-row class='swal-header'>
                <ion-col>${content}</ion-col>
              </ion-row>
            </div>`;
  }

  private getNotificationHtml(msg: string, type: string) {
    return `<div class='swal-container'>
              <ion-row class='swal-img'>
                <ion-col><img src='assets/img/${this.getTypeImg(
                  type
                )}'></ion-col>
              </ion-row>
              <div class='main-content main-content-wide'>
                <ion-row>
                  <ion-col>${msg}</ion-col>
                </ion-row>
              </div>
            </div>`;
  }

  private getCopyPasteHtml(title: string, content: string) {
    return `<div class='swal-container'>
              <ion-row class='main-title'>
                <ion-col>${title}</ion-col>
                <div class='swal-code-copy'>
                  <ion-col class='swal-code-copy-col1'>${content}</ion-col>
                  <ion-col class='swal-code-copy-col2'>
                    <button id='inputSwalCopyButton' style='none' type='button role='button>
                    <img src='assets/icon/copy_icon.svg'>
                    </button>
                  </ion-col>
                </div>
              </ion-row>
            </div>`;
  }

  private getLocationHtml(title, content, content2) {
    return `<div class='swal-icon-as-title'>
              <div>
                <ion-row class='swal-icon-header'>
                <br>
                ${this.getIconHtml('ico-location')}
                </ion-row>
                <div>
                <br>
                  <ion-row class='title'>
                  ${title}
                  </ion-row>
                  <br> <br>
                  <ion-row class='swal-content1'>${content}</ion-row>
                  <br> <br>
                  <ion-row class='swal-content2'>${content2}</ion-row>
                  <br>  <br>
                </div>
              </div>
            </div>`;
  }

  private getCardWarningHtml(data: {
    icon: string;
    title: string;
    lines: TextLine[];
  }) {
    const lines = data.lines
      .map(
        (line) =>
          `<ion-row class='swal-content ${line.style}'>
            <ion-col>${line.text}</ion-col>
          </ion-row>`
      )
      .reduce((res, line) => res + line, '');

    return `<div class='swal-icon-as-title'>
              <div>
                <ion-row class='swal-icon-header'>
                  ${this.getIconHtml(data.icon)}
                </ion-row>
                <div>
                  <ion-row class='title'>
                    ${data.title}
                  </ion-row>
                  ${lines}
                </div>
              </div>
            </div>`;
  }

  getCouponDescriptionHtml(coupon: OfferCupon) {
    const discount =
      coupon.discountNumber > 0
        ? '$' + coupon.discountNumber
        : coupon.discountPercent + '%';

    return `<div class='swal-container'>
              <ion-row class='swal-img'>
                <ion-col><img src='assets/img/${this.getTypeImg(
                  'info'
                )}'></ion-col>
              </ion-row>
              <div class='main-content main-content-start'>
                <ion-row>
                  <ion-col class='align-center'>${coupon.description}</ion-col>
                </ion-row>
                ${this.getCouponInfoDiv(coupon.code, 'Código: ')}
                ${this.getCouponInfoDiv(discount, 'Descuento: ')}
                ${this.getCouponInfoDiv(
                  moment(coupon.validUntil).format('DD/MM/YYYY'),
                  'Válido hasta: '
                )}
              </div>
            </div>`;
  }

  getCouponInfoDiv(value, title) {
    return !value
      ? ''
      : `<ion-row>
        <ion-col class='title-end nowrap'>${title}</ion-col>
        <ion-col>${value}</ion-col>
      </ion-row>`;
  }

  private getStoreInfoHtml(store: Store, openText: string) {
    const logoImg = store.logoImage || 'assets/img/ionic.png';
    const city = store.city.name || store.city;

    return `<div class='swal-container'>
              <div class='main-content main-content-wide'>
                <ion-row class='margin-top'>
                  <ion-col class='logo-container'><img src=' ${logoImg} '></ion-col>
                  <ion-col>                
                    <ion-row class='margin-bottom'>
                      <ion-col class='main-title'> ${store.name} </ion-col>
                      ${this.getStoreRatingHtml(store)}
                    </ion-row>
                    <ion-row>
                      ${this.getIconHtml('map_description_icon')}
                      <ion-col> ${store.address}</ion-col>
                    </ion-row>
                    <ion-row>
                      ${this.getIconHtml('gps_description_icon')}
                      <ion-col>
                      ${this.getStoreDistanceText(store)} ,  ${city} 
                      </ion-col>
                    </ion-row>
                    <ion-row>
                      ${this.getIconHtml('clock_icon')}
                      <ion-col>${openText}</ion-col>
                    </ion-row>
                    <ion-row>
                      ${this.getIconHtml('cutlery_icon')}
                      <ion-col> ${store.speciality} </ion-col>
                    </ion-row>
                  </ion-col>
                </ion-row>
              </div>
            </div>`;
  }

  private getBookingConfirmHtml(
    displayedDate: string,
    selectedHour: string,
    customerNumber: number
  ) {
    return `<div class='swal-container'>
              <ion-row class='swal-img'>
                <ion-col><img src='assets/img/question_img.svg'></ion-col>
              </ion-row>
              <ion-row class='swal-header'>
                <ion-col>¿Confirmar la reserva?</ion-col>
              </ion-row>
              <div class='main-content'>
                <ion-row>
                  <ion-col><img src='assets/icon/calendar_swal_icon.svg'></ion-col>
                  <ion-col>${displayedDate}</ion-col>
                </ion-row>
                <ion-row>
                  <ion-col><img src='assets/icon/clock_swal_icon.svg'></ion-col>
                  <ion-col>${selectedHour} hrs</ion-col>
                </ion-row>
                <ion-row>
                  <ion-col class="booking-swal-icon"><img src='assets/icon/people_swal_icon.svg'></ion-col>
                  <ion-col>${customerNumber} personas</ion-col>
                </ion-row>
              </div>
            </div>`;
  }

  private getTypeImg(type: string) {
    switch (type) {
      case 'info':
        return 'info_img.svg';
      case 'success':
        return 'success_img.svg';
      case 'error':
        return 'error_img.svg';
      case 'warning':
        return 'warning_img.svg';
      case 'question':
        return 'question_img.svg';
    }
  }

  private getIconHtml(iconName: string) {
    return `<ion-col class="img-col">
              <img src="assets/icon/${iconName}.svg">
            </ion-col>`;
  }

  private getStoreDistanceText(store: Store) {
    if (store.distanceFromUser < 1) {
      return 'a ' + store.distanceFromUser * 1000 + ' m';
    }
    return 'a ' + parseFloat(store.distanceFromUser).toFixed(1) + ' km';
  }

  private getStoreRatingHtml(store: Store) {
    if (store.rating > 0) {
      return `<ion-col class="icon-col">
                ${parseFloat(store.rating).toFixed(1)}
                <img src="assets/icon/star_icon.svg"/>
              </ion-col>`;
    }
    return '<ion-col class="new-badge">Nuevo</ion-col>';
  }
}
