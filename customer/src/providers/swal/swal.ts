import { Injectable } from '@angular/core';
import Swal from 'sweetalert2'

@Injectable()
export class SwalProvider {
  constructor() { }

  show(
      content: string, 
      timer: any = false, 
      title: string = '', 
      showCancelButton: any = false, 
      showConfirmButton: any = false,
      cancelButtonText: string = '',
      confirmButtonText: string = '',
      allowOutsideClick: boolean = false,
      allowEscapeKey: boolean = false,
      allowEnterKey: boolean = false
  ) {          
    return Swal({
      html: content,      
      timer: timer,      
      title: title,
      showCancelButton: showCancelButton,
      showConfirmButton: showConfirmButton,
      cancelButtonText: cancelButtonText,
      confirmButtonText: confirmButtonText,
      allowOutsideClick: allowOutsideClick,
      allowEscapeKey: allowEscapeKey,
      allowEnterKey: allowEnterKey
    });
  }

  showInfo(
    content: string, 
    type: string, 
    timer: any = false, 
    showCancelButton: boolean = false, 
    showConfirmButton: boolean = true
  ) {  
    let message = this.getInfoHtml(content, type);
    this.show(message, timer, '', showCancelButton, showConfirmButton, '', 'volver');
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

  showNotification(msg: string, confirmLabel: string, type: string) {
    return this.show(
      this.getNotificationHtml(msg, confirmLabel, type)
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

  showActivateLocation() {  
    return this.show(
      this.getActivateLocationHtml()
    );
  }

  showManageBooking() {  
    return this.show(
      this.getManageBookingHtml()
    );
  }
  
  showBookingConfirm(displayedDate: string, selectedHour: string, customerNumber: number) {
    return this.show(
      this.getBookingConfirmHtml(displayedDate, selectedHour, customerNumber)
    );
  }

  getInfoHtml(content: string, type: string) {
    let img = this.getTypeImg(type);

    return "<div class='swal-container'>"+
    "<ion-row class='swal-img'>"+
      "<ion-col><img src='assets/img/" + img + "'></ion-col>"+
    "</ion-row>"+            
    "<ion-row class='swal-header'>"+
      "<ion-col>" + content + "</ion-col>"+
    "</ion-row>"+       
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
    return "<div class='swal-container'>"+
    "<ion-row class='swal-img'>"+
      "<ion-col><img src='assets/img/" + this.getTypeImg(type) + "'></ion-col>"+
    "</ion-row>"+            
    "<ion-row class='swal-header'>"+
      "<ion-col>" + title + "</ion-col>"+
    "</ion-row>"+    
    "<div class='main-content main-content-wide'>"+
      "<p>" + msg + "</p>"+ 
    "</div>"+
    "<div class='footer'>"+
    "<ion-row>"+    
      '<button id="' + confirmId + '" type="button" role="button" class="button secondary-button">'+
        confirmLabel +
      '</button>' +
      '<button id="' + cancelId + '" type="button" role="button" class="button primary-button">'+
        cancelLabel +
      '</button>' +
    "</ion-row>"+
    "</div>"+   
    "</div>";
  }

  getNotificationHtml(msg: string, confirmLabel: string, type: string) { 
    return "<div class='swal-container'>"+
    "<ion-row class='swal-img'>"+
      "<ion-col><img src='assets/img/" + this.getTypeImg(type) + "'></ion-col>"+
    "</ion-row>"+            
    "<div class='main-content main-content-wide'>"+
    "<ion-row>"+
      "<ion-col>" + msg + "</ion-col>" +
    "</ion-row>"+ 
    "</div>"+
    "<div class='footer'>"+
    "<ion-row>"+    
      '<button id="btnGiveOptionsAccept" type="button" role="button" class="button secondary-button">' + confirmLabel + '</button>' +
      '<button id="btnGiveOptionsCancel" type="button" role="button" class="button primary-button">volver</button>' +
    "</ion-row>"+
    "</div>"+   
    "</div>";
  }

  getUpcomingBookingHtml() {
    return "<div class='swal-container'>"+
    "<ion-row class='swal-img'>"+
      "<ion-col><img src='assets/img/" + this.getTypeImg('info') + "'></ion-col>"+
    "</ion-row>"+            
    "<ion-row class='swal-header'>"+
      "<ion-col>reserva próxima</ion-col>"+
    "</ion-row>"+    
    "<div class='main-content main-content-wide'>"+
      "<p>¿deseas abrir una mesa o confirmar la estadía?</p>" + 
      "<p>si no confirmas 30 minutos pasada la hora de la reserva se te cobrarán cargos extra</p>"+ 
    "</div>"+
    "<div class='footer'>"+
    "<ion-row>"+    
      '<button id="btnShowBookingsConfirm" type="button" role="button" class="button secondary-button">ver reservas</button>' +
      '<button id="btnShowBookingsDismiss" type="button" role="button" class="button primary-button">volver</button>' +
    "</ion-row>"+
    "</div>"+   
    "</div>";
  }

  getClearCartHtml() {
    return "<div class='swal-container'>"+
    "<ion-row class='swal-img'>"+
      "<ion-col><img src='assets/img/" + this.getTypeImg('warning') + "'></ion-col>"+
    "</ion-row>"+            
    "<ion-row class='swal-header'>"+
      "<ion-col>se eliminarán sus pedidos</ion-col>"+
    "</ion-row>"+    
    "<div class='main-content main-content-wide'>"+
    "<ion-row>"+
      "<ion-col>si sales de esta pantalla tus pedidos serán eliminados</ion-col>" +
    "</ion-row>"+ 
    "</div>"+
    "<div class='footer'>"+
    "<ion-row>"+    
      '<button id="btnTakeAwayConfirm" type="button" role="button" class="button secondary-button">eliminar pedidos</button>' +
      '<button id="btnTakeAwayDismiss" type="button" role="button" class="button primary-button">volver</button>' +
    "</ion-row>"+
    "</div>"+   
    "</div>";
  }

  getCancelBookingHtml(debt) {
    let debtMsg = "<div class='main-content main-content-wide'>";
    if (debt) {
      debtMsg += "<ion-row>"+
        "<ion-col>" + 
          "estás a menos de una hora de la reserva, si cancelas se te asignará una multa de: $" + debt + 
        "</ion-col>" +
      "</ion-row>";
    }
    debtMsg += "</div>";

    return "<div class='swal-container'>"+
    "<ion-row class='swal-img'>"+
      "<ion-col><img src='assets/img/" + this.getTypeImg('warning') + "'></ion-col>"+
    "</ion-row>"+            
    "<ion-row class='swal-header swal-header-narrow'>"+
      "<ion-col>se cancelará su reserva</ion-col>"+
    "</ion-row>"+     
    debtMsg +   
    "<div class='footer'>"+
    "<ion-row>"+    
      '<button id="btnBookingConfirm" type="button" role="button" class="button secondary-button">cancelar reserva</button>' +
      '<button id="btnBookingDismiss" type="button" role="button" class="button primary-button">salir</button>' +
    "</ion-row>"+
    "</div>"+   
    "</div>";
  }

  getManageBookingHtml() {
    return "<div class='swal-container'>"+
    "<ion-row class='swal-img'>"+
      "<ion-col><img src='assets/img/" + this.getTypeImg('info') + "'></ion-col>"+
    "</ion-row>"+      
    "<div class='main-content main-content-wide'>"+
      "<p>" + 
          "Al confirmar estadía, todos los pedidos que realices en el restaurante se harán por fuera de Menoo." + 
          "Si confirmas estadía y no te presentas el restaurante podría incluir costos por no presencia" + 
      "</p>" + 
      "<p>Si quieres seguir utilizando Menoo, por favor selecciona 'Abrir Mesa' en el apartado anterior.</p>" +         
    "</div>"+
    "<div class='footer'>"+
    "<ion-row>"+    
      '<button id="btnBookingConfirm" type="button" role="button" class="button secondary-button">confirmar estadía</button>' +
      '<button id="btnBookingOpen" type="button" role="button" class="button secondary-button">abrir mesa</button>' +
      '<button id="btnBookingDismiss" type="button" role="button" class="button primary-button">salir</button>' +
    "</ion-row>"+
    "</div>"+   
    "</div>";
  }

  getBookingConfirmHtml(displayedDate: string, selectedHour: string, customerNumber: number) {
    return "<div class='swal-container'>"+
    "<ion-row class='swal-img'>"+
      "<ion-col><img src='assets/img/question_img.svg'></ion-col>"+
    "</ion-row>"+        
    "<ion-row class='swal-header'>"+
      "<ion-col>confirmas la reserva?</ion-col>"+
    "</ion-row>"+        
    "<div class='main-content'>"+
    "<ion-row>"+
      "<ion-col><img src='assets/icon/calendar_swal_icon.svg'></ion-col>" +
      "<ion-col>" + displayedDate + "</ion-col>" +
    "</ion-row>"+
    "<ion-row>"+
      "<ion-col><img src='assets/icon/clock_swal_icon.svg'></ion-col>" +
      "<ion-col>" + selectedHour + " hrs</ion-col>" +
    "</ion-row>"+
    "<ion-row>"+
      "<ion-col><img src='assets/icon/people_swal_icon.svg'></ion-col>" +
      "<ion-col>" + customerNumber + " personas</ion-col>" +
    "</ion-row>"+    
    "</div>"+
    "<div class='footer'>"+
    "<ion-row>"+    
      '<button id="btnCreateBookingCancel" type="button" role="button" class="button secondary-button">cancelar</button>' +
      '<button id="btnCreateBookingOk" type="button" role="button" class="button primary-button">crear reserva</button>' +
    "</ion-row>"+
    "</div>"+
    "</div>";
  }

  getActivateLocationHtml() {
    return "<div class='swal-container'>"+
    "<ion-row class='swal-img'>"+
      "<ion-col><img src='assets/img/" + this.getTypeImg('info') + "'></ion-col>"+
    "</ion-row>"+            
    "<ion-row class='swal-header'>"+
      "<ion-col>activar localización</ion-col>"+
    "</ion-row>"+    
    "<div class='main-content main-content-wide'>"+
    "<ion-row>"+
      "<ion-col>" + 
        "Para poder usar la aplicación debes dar permisos de ubicación, actívalos en opciones de la aplicación." + 
        "Ésto es necesario para reservar y abrir mesas en restaurantes, saber la distancia a los mismos, etc." + 
      "</ion-col>" +
    "</ion-row>"+ 
    "</div>"+
    "<div class='footer'>"+
    "<ion-row>"+    
      '<button id="btnGiveOptionsOk" type="button" role="button" class="button secondary-button">activar ubicación</button>' +
      '<button id="btnGiveOptionsCancel" type="button" role="button" class="button primary-button">volver</button>' +
    "</ion-row>"+
    "</div>"+   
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
}
