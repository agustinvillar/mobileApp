import { Component } from '@angular/core';
import { NavController, ViewController } from 'ionic-angular';
import { QRScanner, QRScannerStatus } from '@ionic-native/qr-scanner';
import { SwalProvider } from '../../providers/swal/swal';
import { SEMI_BORDER_BOX_IMG } from '../../providers/constants';
import { ERROR_ALLOW_CAMERA, ERROR_TRY_AGAIN } from '../../providers/errors';
import { Platform } from 'ionic-angular/platform/platform';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { LandingPage } from '../landing/landing';
import { LogEvents, Views } from '../../providers/enums';


@Component({
  selector: 'page-qrScanner',
  templateUrl: 'qrScanner.html',
})
export class QrScannerPage {

  /**
   * Define img qr
   */
  readonly SEMI_BORDER_BOX_IMG: string = SEMI_BORDER_BOX_IMG;

  constructor(
    public nav: NavController,
    public viewCtrl: ViewController,
    private qrScanner: QRScanner,
    public swalProvider: SwalProvider,
    public platform: Platform,
    private analyticsProvider: AnalyticsProvider
  ) {
    this.platform.registerBackButtonAction(() => {
      this.goBack();
    });
    this.scan();

    this.analyticsProvider.trackPage(Views.QR_SCANNER);
  }
  /**
   * Open Qr Reader
   */
  scan() {
    this.hideBackground();
    this.qrScanner.prepare().then((status: QRScannerStatus) => {
      if (status.authorized) {
        // start scanning
        let scanSub = this.qrScanner.scan().subscribe((text: string) => {
          this.analyticsProvider.logEvent(LogEvents.QR_SCAN);
          scanSub.unsubscribe(); // stop scanning
          this.goBack(text);
        });
        this.qrScanner.show();
      } else {
        this.openCameraSettings();
      }
    }).catch((e) => {
      this.analyticsProvider.logEvent(LogEvents.ERROR_QR_SCAN);
      console.error('Error: ', JSON.stringify(e));
      e.name === 'CAMERA_ACCESS_DENIED' ?
        this.openCameraSettings() :
        this.swalProvider.showInfo(ERROR_TRY_AGAIN, 'error');
    });
  }
  /**
   * hide background page
   */
  private hideBackground() {
    (window.document.querySelector('ion-app') as HTMLElement).classList.add('qrScannerPage');
  }
  /**
   * stop QR reader
   */
  private stopScanning() {
    (window.document.querySelector('ion-app') as HTMLElement).classList.remove('qrScannerPage');
    this.qrScanner.hide();
    this.qrScanner.destroy();
  }
  /**
   * open settings camera
   */
  async openCameraSettings() {
    await this.swalProvider.showInfo(ERROR_ALLOW_CAMERA, 'error');
    this.qrScanner.openSettings();
  }
  /**
   * Go principal page
   * @param text 
   */
  goBack(text: any = {
    closed: true
  }) {
    this.viewCtrl.dismiss(text);
    this.stopScanning();
  }
  /**
   * hide QR scanner
   */
  dismiss() {
    this.stopScanning();
    this.viewCtrl.dismiss('');
  }
}