import { Component } from '@angular/core';
import { App } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { NotificationUser } from "../../models/notificationUser";
import { NotificationUserProvider } from "../../providers/notificationUser/notificationUser";
import Swal from 'sweetalert2';
import { OrdersPage } from '../../pages/orders/orders';

@Component({ 
  selector: 'notificationUserAlert',
  template: ''
})
export class NotificationUserAlert {
  notSubscription: Subscription;

  constructor(private notificationUserProvider: NotificationUserProvider, public appCtrl: App) { }

  ngOnInit() {
    this.notSubscription = this.notificationUserProvider.getUserNotifications().subscribe(notifications => {      
      notifications.forEach(notification => {
        this.displayNotification(notification);
      });
    });
  }


  displayNotification(notification: NotificationUser) {
    let type = notification.type !== undefined ? notification.type : 'info';
    let confirmButton = this.getConfirmButton(notification);

    Swal({
      title: '',
      type: type,
      html: notification.msg,
      showCancelButton: true,
      showConfirmButton: true,
      confirmButtonText: confirmButton.btnLabel,
      cancelButtonText: "Cerrar"
    }).then(e => {
      Swal.close();
      this.removeNotification(notification).then(() => {
        if (e.value) { confirmButton.btnAction(); }
      });
    });   
  }

  getConfirmButton(notification: NotificationUser) {
    let btn = { btnLabel: 'OK', btnAction: (() => {})};
    switch (notification.redirectTo) {
      case 'orders': {
        btn = { btnLabel: 'Ver mis ordenes', btnAction: (() => this.appCtrl.getRootNav().push(OrdersPage)) };
        break;        
      }
    }    
    return btn;
  }
  
  removeNotification(notification: NotificationUser) {
    return this.notificationUserProvider.deleteNotification(notification);
  }

  ngOnDestroy() {
    this.notSubscription.unsubscribe();
  }
}