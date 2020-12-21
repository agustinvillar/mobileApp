import { Injectable } from '@angular/core';
import Swal from 'sweetalert2'
import { Store } from '../../models/store';
import { OfferCupon } from '../../models/offerCupon';
import { ERROR_STORE_IS_EDITING } from '../errors';
@Injectable()
export class SwalProvider {
  private swalInProgress: boolean = false;

  constructor() { }  

  showGeneric(data: {
    title: string,     
    lines?: string[],
    type: string, 
    options: any
  }) {
    console.log('this.swalInProgress', this.swalInProgress)
    if (this.swalInProgress) return;

    let text = data.title; 
    if (data.lines) {
      if (data.title) text = `<b>${data.title}</b>`;
      if (data.lines) {
        data.lines.forEach(line => {          
          text += `<p class="text-medium">${line}</p>`;
        });
      }
    }    

    return Swal.fire({ 
      html: this.getInfoHtml(text, data.type), 
      ...data.options      
    });
  }

  showBlockingSwal(data: {
    content: string,
    type: string,
    confirmButtonText?: string, 
    timer?: number,
    customClass?: string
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
      onClose: (() => {
        this.swalInProgress = false;
      })
    };
    if (data.timer) { options["timer"] = data.timer; }
    if (data.customClass) { options["customClass"] = data.customClass; }

    return Swal.fire({
      html: this.getInfoHtml(data.content, data.type),
      ...options
    });
  }

  showInput(
    content: string,
    inputType: any,
    inputPlaceholder: string,
    type: string
  ) {
    if (this.swalInProgress) return;

    return Swal.fire({
      html: this.getInfoHtml(content, type),
      input: inputType,
      inputPlaceholder: inputPlaceholder,
      showCloseButton: true,
      confirmButtonText: 'continuar',
      showCancelButton: true,
      cancelButtonText: 'cancelar'
    });
  }

  show(
    content: string,
    options?: {
      timer?: any,
      title?: string,
      showCancelButton?: any,
      showConfirmButton?: any,
      cancelButtonText?: string,
      confirmButtonText?: string,
      allowOutsideClick?: boolean,
      allowEscapeKey?: boolean,
      allowEnterKey?: boolean,
      showCloseButton?: boolean,
      customClass?: string
    }
  ) {
    if (this.swalInProgress) return;

    if (!options) { options = {}; }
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
        container: options.customClass 
      },
      focusConfirm: false,
      focusCancel: false
    });
  }

  showInfo(
    content: string,
    type: string,
    timer: any = false,
    confirmButton: boolean = true,
    customClass: string = ''
  ) {          
    return this.show(
      this.getInfoHtml(content, type),
      {
        timer: timer,
        showConfirmButton: confirmButton,
        confirmButtonText: 'volver',
        customClass: customClass,
        allowOutsideClick: false,
        allowEnterKey: false,
        allowEscapeKey: false
      }
    );
  }

  showNotification(msg: string, type: string, options: any) {
    return this.show(
      this.getNotificationHtml(msg, type),
      ...options
    );
  }

  showCopyPaste(
    title: string,
    content:string,
  ) {
    if (this.swalInProgress) return;

    return Swal.fire({
      html: this.getCopyPasteHtml(title, content),
      showConfirmButton:false,
      showCancelButton: true,
      cancelButtonText: 'volver'
    });
  }

  showConfirm(
    confirmLabel: string,
    confirmId: string,
    cancelLabel: string,
    cancelId: string,
    title: string,
    msg: string,
    type: string
  ) {
    return this.show(
      this.getConfirmHtml(confirmLabel, confirmId, cancelLabel, cancelId, title, msg, type)
    );
  }

  showClearCart() {    
    return this.showGeneric({
      title: `se eliminarán sus pedidos`,
      lines: [`si sales de esta pantalla tus pedidos serán eliminados`],
      type: 'warning',
      options: {
        showCancelButton: true,
        confirmButtonText: 'eliminar pedidos',
        cancelButtonText: 'volver'
      }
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
        cancelButtonText: 'volver'
      }
    });
  }

  showActivateLocation(showCancelButton = true) {
    return this.showGeneric({
      title: `activar localización`,
      lines: [
        `Para poder usar la aplicación debes dar permisos de ubicación, actívalos en opciones de la aplicación.`,
        `Ésto es necesario para utilizar Menoo correctamente.`
      ],
      type: 'warning',
      options: {
        showCancelButton: showCancelButton,
        confirmButtonText: 'activar ubicación',
        cancelButtonText: 'volver'
      }
    });
  }

  showStoreInfo(store: Store, openText: string) {
    return this.show(
      this.getStoreInfoHtml(store, openText),
      {
        customClass: "swal-bottom",
        showConfirmButton: true,
        confirmButtonText: 'ver lugar',
        showCloseButton: true
      }
    );
  }

  showBookingConfirm(displayedDate: string, selectedHour: string, customerNumber: number) {
    return this.show(
      this.getBookingConfirmHtml(displayedDate, selectedHour, customerNumber),
      {
        showConfirmButton: true,
        showCancelButton: true,
        confirmButtonText: 'crear reserva',
        cancelButtonText: 'cancelar'
      }
    );
  }

  showCouponDescription(cupon: OfferCupon) {
    return this.show(
      this.getCouponDescriptionHtml(cupon),
      {
        showConfirmButton: true,
        confirmButtonText: 'volver',
        allowOutsideClick: true
      }
    );
  }
  
  showIsEditingError() {
    return this.showInfo(ERROR_STORE_IS_EDITING, 'error');
  }

  private getInfoHtml(content: string, type: string) {
    return `<div class='swal-container'>
              <ion-row class='swal-img'>
                <ion-col><img src='assets/img/${this.getTypeImg(type)}'></ion-col>
              </ion-row>
              <ion-row class='swal-header'>
                <ion-col>${content}</ion-col>
              </ion-row>
            </div>`;
  }

  private getNotificationHtml(msg: string, type: string) {
    return `<div class='swal-container'>
              <ion-row class='swal-img'>
                <ion-col><img src='assets/img/${this.getTypeImg(type)}'></ion-col>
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
              <ion-row class='swal-header'>
                <ion-col>${title}</ion-col>
                <div class='swal-code-copy'>
                  <ion-col class='swal-code-copy-col1'>${content}</ion-col>
                  <ion-col class='swal-code-copy-col2'>
                    <button id='inputSwalCopyButton' type='button role='button></button>
                    <img src='assets/icon/copy_icon.svg'>
                  </ion-col>
                </div>
              </ion-row>
            </div>`;
  }

  private getCouponDescriptionHtml(cupon: OfferCupon) {
    const discount = cupon.discountNumber > 0 ? '$' + cupon.discountNumber : cupon.discountPercent + '%';

    return `<div class='swal-container'>
              <ion-row class='swal-img'>
                <ion-col><img src='assets/img/${this.getTypeImg('info')}'></ion-col>
              </ion-row>
              <div class='main-content main-content-start'>
                <ion-row>
                  <ion-col class='title-end'>Código: </ion-col>
                  <ion-col>${cupon.code}</ion-col>
                </ion-row>
                <ion-row>
                  <ion-col class='title-end'>Descripción: </ion-col>
                  <ion-col>${cupon.description}</ion-col>
                </ion-row>
                <ion-row>
                  <ion-col class='title-end'>Descuento: </ion-col>
                  <ion-col>${discount}</ion-col>
                </ion-row>
                <ion-row>
                  <ion-col class='title-end'>Vence: </ion-col>
                  <ion-col>${cupon.validUntil}</ion-col>
                </ion-row>
              </div>
            </div>`;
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
                      <ion-col> ${store.address} ,  ${city} </ion-col>
                    </ion-row>
                    <ion-row>
                      ${this.getIconHtml('gps_description_icon')}
                      <ion-col>
                      ${this.getStoreDistanceText(store)}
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

  private getConfirmHtml(
    confirmLabel: string,
    confirmId: string,
    cancelLabel: string,
    cancelId: string,
    title: string,
    msg: string,
    type: string
  ) {
    return "<div class='swal-container'>" +
      "<ion-row class='swal-img'>" +
      "<ion-col><img src='assets/img/" + this.getTypeImg(type) + "'></ion-col>" +
      "</ion-row>" +
      "<ion-row class='swal-header'>" +
      "<ion-col>" + title + "</ion-col>" +
      "</ion-row>" +
      "<div class='main-content main-content-wide'>" +
      "<p>" + msg + "</p>" +
      "</div>" +
      "<div class='footer'>" +
      "<ion-row>" +
      '<button id="' + confirmId + '" type="button" role="button" class="button secondary-button">' +
      confirmLabel +
      '</button>' +
      '<button id="' + cancelId + '" type="button" role="button" class="button primary-button">' +
      cancelLabel +
      '</button>' +
      "</ion-row>" +
      "</div>" +
      "</div>";
  }

  private getBookingConfirmHtml(displayedDate: string, selectedHour: string, customerNumber: number) {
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
                  <ion-col><img src='assets/icon/people_swal_icon.svg'></ion-col>
                  <ion-col>${customerNumber} personas</ion-col>
                </ion-row>
              </div>
            </div>`;
  }

  private getTypeImg(type: string) {
    switch (type) {
      case 'info': return 'info_img.svg';
      case 'success': return 'success_img.svg';
      case 'error': return 'error_img.svg';
      case 'warning': return 'warning_img.svg';
      case 'question': return 'question_img.svg';
    }
  }

  private getIconHtml(iconName: string) {
    return `<ion-col class="img-col">
              <img src="assets/icon/${iconName}.svg">
            </ion-col>`;
  }

  private getStoreDistanceText(store: Store) {
    if (store.distanceFromUser < 1) {
      return store.distanceFromUser * 1000 + ' m de distancia';
    }
    return parseFloat(store.distanceFromUser).toFixed(1) + ' km de distancia';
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
