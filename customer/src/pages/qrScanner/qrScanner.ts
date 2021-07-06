import { Component } from '@angular/core';
import { QRScanner, QRScannerStatus } from '@ionic-native/qr-scanner';
import { ViewController } from 'ionic-angular';
import { Platform } from 'ionic-angular/platform/platform';
import { SEMI_BORDER_BOX_IMG } from '../../providers/constants';
import { ERROR_ALLOW_CAMERA, ERROR_TRY_AGAIN } from '../../providers/errors';
import { SwalProvider } from '../../providers/swal/swal';


@Component({
  selector: 'page-qrScanner',
  templateUrl: 'qrScanner.html',
})
export class QrScannerPage {
  readonly SEMI_BORDER_BOX_IMG: string = SEMI_BORDER_BOX_IMG;

  constructor(
    public viewCtrl: ViewController, private qrScanner: QRScanner, public swalProvider: SwalProvider,
    public platform:Platform
  ) {
    this.platform.registerBackButtonAction(() => {
       this.goBack();
    });
    this.scan();
  }

  async scan() {
    this.hideBackground();
    try {
      let status: QRScannerStatus = await this.qrScanner.prepare();
      if (status.authorized) {
        // start scanning
        let scanSub = this.qrScanner.scan().subscribe((text: string) => {
          scanSub.unsubscribe(); // stop scanning
          this.goBack(text);
        });
        this.qrScanner.show();
      } else {
        this.openCameraSettings()
      }
    } catch (e) {
      console.log('Error: ', JSON.stringify(e));
      e.name === 'CAMERA_ACCESS_DENIED' ?
        this.openCameraSettings() :
        this.swalProvider.showInfo(ERROR_TRY_AGAIN, 'error');
    }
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
