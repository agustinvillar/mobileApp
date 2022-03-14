import { Component } from '@angular/core';
import { App } from 'ionic-angular';
import { Subscription } from 'rxjs';
import { NotificationUserProvider } from '../../providers/notificationUser/notificationUser';
import { NotificationUser } from '../../models/notificationUser';
import { NotificationConfirmButton } from '../../models/notificationConfirmButton';
import { OrdersPage } from '../../pages/orders/orders';
import { SelectBookingPage } from '../../pages/selectBooking/selectBooking';
import { SwalProvider } from '../../providers/swal/swal';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { LogEvents } from '../../providers/enums';

@Component({
  selector: 'notificationUserAlert',
  template: '',
})
export class NotificationUserAlert {
  notSubscription: Subscription;

  constructor(
    private notificationUserProvider: NotificationUserProvider,
    public appCtrl: App,
    public swalProvider: SwalProvider,
    public commonCodeProvider: CommonCodeProvider,
    public analyticsProvider: AnalyticsProvider
  ) { }

  ngOnInit() {
    this.notSubscription = this.notificationUserProvider
      .getUserNotifications()
      .subscribe((notifications) => {
        notifications.forEach((notification) => {
          if (notification.from !== 'cash') {
            this.displayNotification(notification);
          }
        });
      });
  }

  displayNotification(notification: NotificationUser) {
    if (notification.redirectTo != '') {
      let confirmButton = this.getConfirmButton(notification);
      this.alert(notification, confirmButton);
    } else {
      this.alertSimple(notification);
    }
  }

  getConfirmButton(notification: NotificationUser) {
    let btn: NotificationConfirmButton = {
      btnLabel: 'OK',
      btnAction: () => { },
    };
    switch (notification.redirectTo) {
      case 'orders': {
        btn = {
          btnLabel: 'Ver mis ordenes',
          btnAction: () => this.appCtrl.getRootNavs()[0].push(OrdersPage),
        };
        break;
      }
      case 'bookings': {
        btn = {
          btnLabel: 'Ver mis reservas',
          btnAction: () => this.appCtrl.getRootNavs()[0].push(SelectBookingPage),
        };
        break;
      }
    }
    return btn;
  }

  async alert(
    notification: NotificationUser,
    confirmButton: NotificationConfirmButton
  ) {

    if (notification.msg.includes('Tu pedido ha sido cancelado')) {
      this.analyticsProvider.logEvent(LogEvents.PUSH_CANCEL);
    }

    const swal = await this.swalProvider.showNotification(
      notification.msg.replace('restaurante', 'local'),
      notification.type || 'info',
      {
        confirmButtonText: confirmButton.btnLabel,
        showCancelButton: true,
        cancelButtonText: 'volver',
      }
    );
    await this.removeNotification(notification);
    if (swal.value) confirmButton.btnAction();
  }

  async alertSimple(notification: NotificationUser) {
    await this.swalProvider.showNotification(
      notification.msg,
      notification.type || 'info',
      { confirmButtonText: 'volver' }
    );
    this.removeNotification(notification);
  }

  removeNotification(notification: NotificationUser) {
    return this.notificationUserProvider.deleteNotification(notification);
  }

  ngOnDestroy() {
    this.notSubscription.unsubscribe();
  }
}
