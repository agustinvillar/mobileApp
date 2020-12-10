import { Component } from '@angular/core';
import { App } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { NotificationUserProvider } from "../../providers/notificationUser/notificationUser";
import { NotificationUser } from "../../models/notificationUser";
import { NotificationConfirmButton } from '../../models/notificationConfirmButton';
import Swal from 'sweetalert2';
import { OrdersPage } from '../../pages/orders/orders';
import { SelectBookingPage } from '../../pages/selectBooking/selectBooking';
import { SwalProvider } from '../../providers/swal/swal';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';

@Component({ 
  selector: 'notificationUserAlert',
  template: ''
})

export class NotificationUserAlert {
  notSubscription: Subscription;

  constructor(
    private notificationUserProvider: NotificationUserProvider, 
    public appCtrl: App, 
    public swalProvider: SwalProvider,
    public commonCodeProvider:CommonCodeProvider
    ) { }

  ngOnInit() {
    this.notSubscription = this.notificationUserProvider.getUserNotifications().subscribe(notifications => {      
      notifications.forEach(notification => {
        this.displayNotification(notification);
      });
    });
  }

  displayNotification(notification: NotificationUser) {
    if(notification.redirectTo!=""){
      let confirmButton = this.getConfirmButton(notification);
      this.alert(notification, confirmButton);     
    }else{
      this.alertSimple(notification);
    }
  }

  getConfirmButton(notification: NotificationUser) {
    let btn : NotificationConfirmButton = { btnLabel: 'OK', btnAction: (() => {})};
    switch (notification.redirectTo) {
      case 'orders': {
        btn = { 
          btnLabel: 'Ver mis ordenes', 
          btnAction: (() => this.appCtrl.getRootNav().push(OrdersPage)) 
        };
        break;        
      }
      case 'bookings': {
        btn = { 
          btnLabel: 'Ver mis reservas', 
          btnAction: (() => this.appCtrl.getRootNav().push(SelectBookingPage)) 
        };
        break;        
      }
    }    
    return btn;
  }

  alert(notification: NotificationUser, confirmButton: NotificationConfirmButton) {
    let type = notification.type !== undefined ? notification.type : 'info';

    this.swalProvider.showNotification(notification.msg, confirmButton.btnLabel, type);
    
    let btn1 = document.getElementById("btnGiveOptionsAccept");
    btn1.addEventListener("click", e =>{
      this.commonCodeProvider.setTimeOut(function(){ Swal.clickCancel(); }, 300);
      this.removeNotification(notification).then(() =>{
        confirmButton.btnAction();
      })
    });
    let btn2 = document.getElementById("btnGiveOptionsCancel");
    btn2.addEventListener("click", e =>{
      this.removeNotification(notification);
      this.commonCodeProvider.setTimeOut(function(){ Swal.clickCancel(); }, 300);
    })
  }

  alertSimple(notification: NotificationUser) {
    let type = notification.type !== undefined ? notification.type : 'info';

    this.swalProvider.showNotificationSimple(notification.msg, type);
    
    let btn2 = document.getElementById("btnGiveOptionsCancel");
    btn2.addEventListener("click", e =>{
      this.removeNotification(notification);
      this.commonCodeProvider.setTimeOut(function(){ Swal.clickCancel(); }, 300);
    })
  }
  
  removeNotification(notification: NotificationUser) {
    return this.notificationUserProvider.deleteNotification(notification);
  }

  ngOnDestroy() {
    this.notSubscription.unsubscribe();
  }
}