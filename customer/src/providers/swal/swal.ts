import { Injectable } from '@angular/core';
import Swal from 'sweetalert2'
import { Store } from '../../models/store';
import { OfferCupon } from '../../models/offerCupon';
import moment from 'moment';

@Injectable()
export class SwalProvider {
  public swalInProgress: boolean;
  constructor() { }

  showGeneric(message: string, type: string, options: any) {
    return Swal({ 
      html: this.getInfoHtml(message, type), 
      ...options 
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
    if(!this.swalInProgress){
      this.swalInProgress = true;
      if (!options) { options = {}; }
      return Swal({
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
        customClass: options.customClass,
        focusConfirm: false,
        focusCancel: false,
        onClose: (()=>{
          this.swalInProgress = false;
        })
      });
    }
  }


  showBlockingSwal(data: {
    content: string,
    type: string,
    timer?: number,
    customClass?: string
  }) {
    const message = this.getInfoHtml(data.content, data.type);
    let options = {
      showConfirmButton: false,
      showCancelButton: false,
      showCloseButton: false,
      allowOutsideClick: false,
      allowEnterKey: false,
      allowEscapeKey: false
    };
    if (data.timer) { options["timer"] = data.timer; }
    if (data.customClass) { options["customClass"] = data.customClass; }
    return this.show(message, options);
  }

  showInfo(
    content: string,
    type: string,
    timer: any = false,
    confirmButton: boolean = true,
    customClass: string = ''
  ) {
    let message = this.getInfoHtml(content, type);

    return this.show(
      message,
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

  showInput(
    content: string,
    inputType: any,
    inputPlaceholder: string,
    type: string
  ) {

    if(!this.swalInProgress){
      this.swalInProgress = true;
      let html = this.getInputHtml(content, type);

      return Swal(
        {
          html: html,
          input: inputType,
          inputPlaceholder: inputPlaceholder,
          showCloseButton: true,
          confirmButtonText: 'continuar',
          showCancelButton: true,
          cancelButtonText: 'cancelar',
          onAfterClose: (()=>{
            this.swalInProgress = false;
          })
        }
      );
    }
  }

  showCopyPaste(
    title: string,
    content:string,
  ) {
    if(!this.swalInProgress){
      this.swalInProgress = true;
      let html = this.getCopyPasteHtml(title, content);

      return Swal(
        {
          html: html,
          showCloseButton: true,
          showConfirmButton:false,
          showCancelButton: true,
          cancelButtonText: 'volver',
          onAfterClose: (()=>{
            this.swalInProgress = false;
          })
        }
      );
    }
  }


  showNotification(msg: string, confirmLabel: string, type: string) {
    return this.show(
      this.getNotificationHtml(msg, confirmLabel, type)
    );
  }
  showNotificationSimple(msg: string, type: string) {
    return this.show(
      this.getNotificationHtmlOnlyCancel(msg, type)
    );
  }

  showCancelBooking(debt) {
    return this.show(
      this.getCancelBookingHtml(debt)
    );
  }

  showUpcomingBooking() {
    return this.show(
      this.getUpcomingBookingHtml()
    );
  }

  showClearCart() {
    return this.show(
      this.getClearCartHtml()
    );
  }

  showClearCartEnter() {
    return this.show(
      this.getClearCartHtmlEnter()
    );
  }

  showActivateLocation() {
    return this.show(
      this.getActivateLocationHtml()
    );
  }

  showActivateGPS() {
    return this.show(
      this.getActivateGPSHtml()
    )
  }

  showMinVersion(msg, buttonmsg, type) {
    return this.show(
      this.getMinVersionHtml(msg, buttonmsg, type)
    )
  }

  showStoreInfo(store: Store, openText: string) {
    return this.show(
      this.getStoreInfoHtml(store, openText),
      {
        customClass: "swal-bottom",
        showConfirmButton: true,
        confirmButtonText: 'ver lugar',
        showCloseButton: true,
        allowOutsideClick: true
      }
    );
  }

  showBookingConfirm(displayedDate: string, selectedHour: string, customerNumber: number) {
    return this.show(
      this.getBookingConfirmHtml(displayedDate, selectedHour, customerNumber)
    );
  }

  showCouponDescription(cupon: OfferCupon) {
    return this.show(
      this.getCouponDescriptionHtml(cupon),
      {
        showConfirmButton: true,
        confirmButtonText: 'volver'
      }
    );
  }
  showIsEditingError() {
    return this.showInfo('El restaurante no está disponible.', 'error');
  }

  getInputHtml(content: string, type: string) {
    let img = this.getTypeImg(type);

    return "<div class='swal-container'>" +
      "<ion-row class='swal-img'>" +
      "<ion-col><img src='assets/img/" + img + "'></ion-col>" +
      "</ion-row>" +
      "<ion-row class='swal-header'>" +
      "<ion-col>" + content + "</ion-col>" +
      "</ion-row>" +
      "</div>";
  }

  getCopyPasteHtml(title: string, content:string) {
    return "<div class='swal-container'>" +
      "<ion-row class='swal-header'>" +
      "<ion-col>" + title + "</ion-col>" +
      "<div class='swal-code-copy'>" +
      "<ion-col class='swal-code-copy-col1'>" + content + "</ion-col>" +
      "<ion-col class='swal-code-copy-col2'><button id='inputSwalCopyButton' type='button role='button></button><img src='assets/icon/copy_icon.svg'></ion-col>" +
      "</ion-row>" +
      "</div>" +
      "</div>";
  }

  getInfoHtml(content: string, type: string) {
    let img = this.getTypeImg(type);

    return "<div class='swal-container'>" +
      "<ion-row class='swal-img'>" +
      "<ion-col><img src='assets/img/" + img + "'></ion-col>" +
      "</ion-row>" +
      "<ion-row class='swal-header'>" +
      "<ion-col>" + content + "</ion-col>" +
      "</ion-row>" +
      "</div>";
  }

  getCouponDescriptionHtml(coupon: OfferCupon) {
    const img = this.getTypeImg('info');
    const discount = coupon.discountNumber > 0 ? 
      '$' + coupon.discountNumber : 
      coupon.discountPercent + '%';

    return "<div class='swal-container'>" +
        "<ion-row class='swal-img'>" +
          "<ion-col><img src='assets/img/" + img + "'></ion-col>" +
        "</ion-row>" +
        "<div class='main-content main-content-start'>" +
          "<ion-row><ion-col class='align-center'>" +
          coupon.description +
          "</ion-col></ion-row>" +
          this.getCouponInfoDiv(coupon.code, 'Código: ') +
          this.getCouponInfoDiv(discount, 'Descuento: ') +
          this.getCouponInfoDiv(moment(coupon.validUntil).format('DD/MM/YYYY'), 'Válido hasta: ') +
        "</div>" +
      "</div>";
  }

  getCouponInfoDiv(value, title) {
    return !value ? '' : 
      "<ion-row>" +
        "<ion-col class='title-end nowrap'>" + title + "</ion-col>" +
        "<ion-col>" + value + "</ion-col>" +
      "</ion-row>";
  }

  getStoreInfoHtml(store: Store, openText: string) {
    let logoImg = store.logoImage ? store.logoImage : 'assets/img/ionic.png';
    let city = store.city.name ? store.city.name : store.city;
    return "<div class='swal-container'>" +
      "<div class='main-content main-content-wide'>" +
      "<ion-row class='margin-top'>" +
      "<ion-col class='logo-container'><img src='" + logoImg + "'></ion-col>" +
      "<ion-col>" +
      "<ion-row class='margin-bottom'>" +
      "<ion-col class='main-title'>" + store.name + "</ion-col>" +
      this.getStoreRatingHtml(store) +
      "</ion-row>" +
      "<ion-row>" +
      this.getIconHtml("map_description_icon") +
      "<ion-col>" + store.address + ", " + city + "</ion-col>" +
      "</ion-row>" +
      "<ion-row>" +
      this.getIconHtml("gps_description_icon") +
      "<ion-col>" +
      this.getStoreDistanceText(store) +
      "</ion-col>" +
      "</ion-row>" +
      "<ion-row>" +
      this.getIconHtml("clock_icon") +
      "<ion-col>" + openText + "</ion-col>" +
      "</ion-row>" +
      "<ion-row>" +
      this.getIconHtml("cutlery_icon") +
      "<ion-col>" + store.speciality + "</ion-col>" +
      "</ion-row>" +
      "</ion-col>" +
      "</ion-row>" +
      "</div>" +
      "</div>";
  }

  getConfirmHtml(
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

  getNotificationHtml(msg: string, confirmLabel: string, type: string) {
    return "<div class='swal-container'>" +
      "<ion-row class='swal-img'>" +
      "<ion-col><img src='assets/img/" + this.getTypeImg(type) + "'></ion-col>" +
      "</ion-row>" +
      "<div class='main-content main-content-wide'>" +
      "<ion-row>" +
      "<ion-col>" + msg + "</ion-col>" +
      "</ion-row>" +
      "</div>" +
      "<div class='footer'>" +
      "<ion-row>" +
      '<button id="btnGiveOptionsAccept" type="button" role="button" class="button secondary-button">' + confirmLabel + '</button>' +
      '<button id="btnGiveOptionsCancel" type="button" role="button" class="button primary-button">volver</button>' +
      "</ion-row>" +
      "</div>" +
      "</div>";
  }

  getMinVersionHtml(msg: string, confirmLabel: string, type: string) {
    return "<div class='swal-container'>" +
      "<ion-row class='swal-img'>" +
      "<ion-col><img src='assets/img/" + this.getTypeImg(type) + "'></ion-col>" +
      "</ion-row>" +
      "<div class='main-content main-content-wide'>" +
      "<ion-row>" +
      "<ion-col>" + msg + "</ion-col>" +
      "</ion-row>" +
      "</div>" +
      "<div class='footer'>" +
      "<ion-row>" +
      '<button id="btnGiveOptionsAccept" type="button" role="button" class="button secondary-button">' + confirmLabel + '</button>' +
      "</ion-row>" +
      "</div>" +
      "</div>";
  }

  getNotificationHtmlOnlyCancel(msg: string, type: string) {
    return "<div class='swal-container'>" +
      "<ion-row class='swal-img'>" +
      "<ion-col><img src='assets/img/" + this.getTypeImg(type) + "'></ion-col>" +
      "</ion-row>" +
      "<div class='main-content main-content-wide'>" +
      "<ion-row>" +
      "<ion-col>" + msg + "</ion-col>" +
      "</ion-row>" +
      "</div>" +
      "<div class='footer'>" +
      "<ion-row>" +
      '<button id="btnGiveOptionsCancel" type="button" role="button" class="button primary-button">volver</button>' +
      "</ion-row>" +
      "</div>" +
      "</div>";
  }

  getUpcomingBookingHtml() {
    return "<div class='swal-container'>" +
      "<ion-row class='swal-img'>" +
      "<ion-col><img src='assets/img/" + this.getTypeImg('info') + "'></ion-col>" +
      "</ion-row>" +
      "<ion-row class='swal-header'>" +
      "<ion-col>reserva próxima</ion-col>" +
      "</ion-row>" +
      "<div class='main-content main-content-wide'>" +
      "<p>¿deseas abrir una mesa?</p>" +
      "</div>" +
      "<div class='footer'>" +
      "<ion-row>" +
      '<button id="btnShowBookingsConfirm" type="button" role="button" class="button secondary-button">Abrir mesa</button>' +
      '<button id="btnShowBookingsDismiss" type="button" role="button" class="button primary-button">volver</button>' +
      "</ion-row>" +
      "</div>" +
      "</div>";
  }

  getClearCartHtml() {
    return "<div class='swal-container'>" +
      "<ion-row class='swal-img'>" +
      "<ion-col><img src='assets/img/" + this.getTypeImg('warning') + "'></ion-col>" +
      "</ion-row>" +
      "<ion-row class='swal-header'>" +
      "<ion-col>se eliminarán sus pedidos</ion-col>" +
      "</ion-row>" +
      "<div class='main-content main-content-wide'>" +
      "<ion-row>" +
      "<ion-col>si sales de esta pantalla tus pedidos serán eliminados</ion-col>" +
      "</ion-row>" +
      "</div>" +
      "<div class='footer'>" +
      "<ion-row>" +
      '<button id="btnTakeAwayConfirm" type="button" role="button" class="button secondary-button">eliminar pedidos</button>' +
      '<button id="btnTakeAwayDismiss" type="button" role="button" class="button primary-button">volver</button>' +
      "</ion-row>" +
      "</div>" +
      "</div>";
  }

  getClearCartHtmlEnter() {
    return "<div class='swal-container'>" +
      "<ion-row class='swal-img'>" +
      "<ion-col><img src='assets/img/" + this.getTypeImg('warning') + "'></ion-col>" +
      "</ion-row>" +
      "<ion-row class='swal-header'>" +
      "<ion-col>Tienes pedidos en tu carrito</ion-col>" +
      "</ion-row>" +
      "<div class='main-content main-content-wide'>" +
      "<ion-row>" +
      "<ion-col>de proseguir tus pedidos serán eliminados</ion-col>" +
      "</ion-row>" +
      "</div>" +
      "<div class='footer'>" +
      "<ion-row>" +
      '<button id="btnTakeAwayEnterConfirm" type="button" role="button" class="button secondary-button">eliminar pedidos</button>' +
      '<button id="btnTakeAwayEnterDismiss" type="button" role="button" class="button primary-button">volver</button>' +
      "</ion-row>" +
      "</div>" +
      "</div>";
  }

  getCancelBookingHtml(debt) {
    let debtMsg = "<div class='main-content main-content-wide'>";
    if (debt) {
      debtMsg += "<ion-row>" +
        "<ion-col>" +
        "¿Seguro que deseas cancelar la reserva?"
      "</ion-col>" +
        "</ion-row>";
    }
    debtMsg += "</div>";

    return "<div class='swal-container'>" +
      "<ion-row class='swal-img'>" +
      "<ion-col><img src='assets/img/" + this.getTypeImg('warning') + "'></ion-col>" +
      "</ion-row>" +
      "<ion-row class='swal-header swal-header-narrow'>" +
      "<ion-col>se cancelará su reserva</ion-col>" +
      "</ion-row>" +
      debtMsg +
      "<div class='footer'>" +
      "<ion-row>" +
      '<button id="btnBookingConfirm" type="button" role="button" class="button secondary-button">cancelar reserva</button>' +
      '<button id="btnBookingDismiss" type="button" role="button" class="button primary-button">salir</button>' +
      "</ion-row>" +
      "</div>" +
      "</div>";
  }

  getBookingConfirmHtml(displayedDate: string, selectedHour: string, customerNumber: number) {
    return "<div class='swal-container'>" +
      "<ion-row class='swal-img'>" +
      "<ion-col><img src='assets/img/question_img.svg'></ion-col>" +
      "</ion-row>" +
      "<ion-row class='swal-header'>" +
      "<ion-col>¿Confirmar la reserva?</ion-col>" +
      "</ion-row>" +
      "<div class='main-content'>" +
      "<ion-row>" +
      "<ion-col><img src='assets/icon/calendar_swal_icon.svg'></ion-col>" +
      "<ion-col>" + displayedDate + "</ion-col>" +
      "</ion-row>" +
      "<ion-row>" +
      "<ion-col><img src='assets/icon/clock_swal_icon.svg'></ion-col>" +
      "<ion-col>" + selectedHour + " hrs</ion-col>" +
      "</ion-row>" +
      "<ion-row>" +
      "<ion-col><img src='assets/icon/people_swal_icon.svg'></ion-col>" +
      "<ion-col>" + customerNumber + " personas</ion-col>" +
      "</ion-row>" +
      "</div>" +
      "<div class='footer'>" +
      "<ion-row>" +
      '<button id="btnCreateBookingOk" type="button" role="button" class="button secondary-button">crear reserva</button>'+
      '<button id="btnCreateBookingCancel" type="button" role="button" class="button primary-button">cancelar</button>' +
      "</ion-row>" +
      "</div>" +
      "</div>";
  }

  getActivateLocationHtml() {
    return "<div class='swal-container'>" +
      "<ion-row class='swal-img'>" +
      "<ion-col><img src='assets/img/" + this.getTypeImg('info') + "'></ion-col>" +
      "</ion-row>" +
      "<ion-row class='swal-header'>" +
      "<ion-col>activar localización</ion-col>" +
      "</ion-row>" +
      "<div class='main-content main-content-wide'>" +
      "<ion-row>" +
      "<ion-col>" +
      "Para poder usar la aplicación debes dar permisos de ubicación, actívalos en opciones de la aplicación. " +
      "Ésto es necesario para utilizar Menoo correctamente." +
      "</ion-col>" +
      "</ion-row>" +
      "</div>" +
      "<div class='footer'>" +
      "<ion-row>" +
      '<button id="btnGiveOptionsOk" type="button" role="button" class="button secondary-button">activar ubicación</button>' +
      '<button id="btnGiveOptionsCancel" type="button" role="button" class="button primary-button">volver</button>' +
      "</ion-row>" +
      "</div>" +
      "</div>";
  }

  getActivateGPSHtml() {
    return "<div class='swal-container'>" +
      "<ion-row class='swal-img'>" +
      "<ion-col><img src='assets/img/" + this.getTypeImg('info') + "'></ion-col>" +
      "</ion-row>" +
      "<ion-row class='swal-header'>" +
      "<ion-col>activar localización</ion-col>" +
      "</ion-row>" +
      "<div class='main-content main-content-wide'>" +
      "<ion-row>" +
      "<ion-col>" +
      "Para poder usar la aplicación debes de tener la localización activada. " +
      "Ésto es necesario para utilizar Menoo correctamente." +
      "</ion-col>" +
      "</ion-row>" +
      "</div>" +
      "<div class='footer'>" +
      "<ion-row>" +
      '<button id="btnGiveOptionsOk" type="button" role="button" class="button secondary-button">activar ubicación</button>' +
      "</ion-row>" +
      "</div>" +
      "</div>";
  }

  getTypeImg(type: string) {
    switch (type) {
      case 'info': return 'info_img.svg';
      case 'success': return 'success_img.svg';
      case 'error': return 'error_img.svg';
      case 'warning': return 'warning_img.svg';
      case 'question': return 'question_img.svg';
    }
  }

  getIconHtml(iconName: string) {
    return '<ion-col class="img-col">' +
      '<img src="assets/icon/' + iconName + '.svg">' +
      '</ion-col>';
  }

  getStoreDistanceText(store: Store) {
    if (store.distanceFromUser < 1) {
      return store.distanceFromUser * 1000 + ' m de distancia';
    }
    return parseFloat(store.distanceFromUser).toFixed(1) + ' km de distancia';
  }
  getStoreRatingHtml(store: Store) {
    if (store.rating > 0) {
      return "<ion-col class='icon-col'>" +
        parseFloat(store.rating).toFixed(1) +
        "<img src='assets/icon/star_icon.svg'/>" +
        "</ion-col>"
    }
    return "<ion-col class='new-badge'>Nuevo</ion-col>";
  }
}
