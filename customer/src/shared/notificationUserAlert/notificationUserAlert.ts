import { Component } from '@angular/core';
import { App, AlertController } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { NotificationUserProvider } from "../../providers/notificationUser/notificationUser";
import { NotificationUser } from "../../models/notificationUser";
import { NotificationConfirmButton } from '../../models/notificationConfirmButton';
import Swal from 'sweetalert2';
import { OrdersPage } from '../../pages/orders/orders';
import { SelectBookingPage } from '../../pages/selectBooking/selectBooking';

@Component({ 
  selector: 'notificationUserAlert',
  template: ''
})

export class NotificationUserAlert {
  notSubscription: Subscription;

  constructor(
    private notificationUserProvider: NotificationUserProvider, 
    public appCtrl: App, 
    public alertCtrl: AlertController
    ) { }

  ngOnInit() {
    this.notSubscription = this.notificationUserProvider.getUserNotifications().subscribe(notifications => {      
      notifications.forEach(notification => {
        this.displayNotification(notification);
      });
    });
  }

  displayNotification(notification: NotificationUser) {
    let confirmButton = this.getConfirmButton(notification);
    this.showPrompt(notification, confirmButton);     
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

  showPrompt(notification: NotificationUser, confirmButton: NotificationConfirmButton) {
    // const prompt = this.alertCtrl.create({
    //   title: 'Atención',
    //   message: notification.msg,
    //   buttons: [
    //     {
    //       text: confirmButton.btnLabel,
    //       handler: () => {
    //         this.removeNotification(notification).then(() => {
    //           confirmButton.btnAction();
    //         });
    //       }
    //     },
    //     {
    //       text: 'Volver',
    //       handler: () => {
    //         this.removeNotification(notification);
    //       }
    //     }        
    //   ]
    // });
    // prompt.present();
    let type = notification.type !== undefined ? notification.type : 'info';
    Swal({
      title: 'ATENCIÓN',
      type: type,
      html: notification.msg,
      showCancelButton: true,
      showConfirmButton: true,
      confirmButtonText: confirmButton.btnLabel,
      cancelButtonText: "Volver"
    }).then(e => {
      Swal.close();
      this.removeNotification(notification).then(() => {
        if (e.value) { confirmButton.btnAction(); }
      });
    });  
  }

  //In case of wanting to use SweetAlerts instead of Ionic Alerts
  showSwal(notification: NotificationUser, confirmButton: NotificationConfirmButton) {
    let type = notification.type !== undefined ? notification.type : 'info';
    Swal({
      title: '',
      type: type,
      html: notification.msg,
      heightAuto: false,
      showCancelButton: true,
      showConfirmButton: true,
      confirmButtonText: confirmButton.btnLabel,
      cancelButtonText: "Volver"
    }).then(e => {
      Swal.close();
      this.removeNotification(notification).then(() => {
        if (e.value) { confirmButton.btnAction(); }
      });
    });  
  }
  
  removeNotification(notification: NotificationUser) {
    return this.notificationUserProvider.deleteNotification(notification);
  }

  ngOnDestroy() {
    this.notSubscription.unsubscribe();
  }
}