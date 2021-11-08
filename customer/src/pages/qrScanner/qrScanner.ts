import { Component } from '@angular/core';
import { ViewController } from 'ionic-angular';
import { QRScanner, QRScannerStatus } from '@ionic-native/qr-scanner';
import { SwalProvider } from '../../providers/swal/swal';
import { SEMI_BORDER_BOX_IMG } from '../../providers/constants';
import { ERROR_ALLOW_CAMERA, ERROR_TRY_AGAIN } from '../../providers/errors';
import { Platform } from 'ionic-angular/platform/platform';
import { AnalyticsProvider } from '../../providers/analytics/analytics';


@Component({
  selector: 'page-qrScanner',
  templateUrl: 'qrScanner.html',
})
export class QrScannerPage {
  readonly SEMI_BORDER_BOX_IMG: string = SEMI_BORDER_BOX_IMG;

  constructor(
    public viewCtrl: ViewController, private qrScanner: QRScanner, public swalProvider: SwalProvider,
    public platform:Platform, private analyticsProvider: AnalyticsProvider
  ) {
    this.platform.registerBackButtonAction(() => {
       this.goBack();
    });
    this.scan();
  }

  scan() {
    this.hideBackground();
    this.qrScanner.prepare().then((status: QRScannerStatus) => {
      if (status.authorized) {
        // start scanning
        let scanSub = this.qrScanner.scan().subscribe((text: string) => {
          this.analyticsProvider.logEvent('mn_QRscan', 'QR_SCANNER');
          scanSub.unsubscribe(); // stop scanning
          this.goBack(text);
        });
        this.qrScanner.show();
      } else {
        this.openCameraSettings();
      }
    }).catch((e) => {
      this.analyticsProvider.logEvent('err_QRCameraScan', 'QR_SCANNER');
      console.error('Error: ', JSON.stringify(e));
      e.name === 'CAMERA_ACCESS_DENIED' ?
        this.openCameraSettings() :
        this.swalProvider.showInfo(ERROR_TRY_AGAIN, 'error');

    });
  }

  private hideBackground() {
    (window.document.querySelector('ion-app') as HTMLElement).classList.add('qrScannerPage');
  }

  private stopScanning() {
    (window.document.querySelector('ion-app') as HTMLElement).classList.remove('qrScannerPage');
    this.qrScanner.hide();
    this.qrScanner.destroy();
  }

  async openCameraSettings() {
    await this.swalProvider.showInfo(ERROR_ALLOW_CAMERA, 'error');
    this.qrScanner.openSettings();
  }

  goBack(text: any = { closed: true }) {
    this.viewCtrl.dismiss(text);
    this.stopScanning();
  }
}
