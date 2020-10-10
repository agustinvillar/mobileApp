import { Component } from '@angular/core';
import { NavController, ViewController } from 'ionic-angular';
import { QRScanner, QRScannerStatus } from '@ionic-native/qr-scanner';
import { SwalProvider } from '../../providers/swal/swal';
import { SEMI_BORDER_BOX_IMG } from '../../providers/constants';
import { ERROR_ALLOW_CAMERA } from '../../providers/errors';


@Component({
  selector: 'page-qrScanner',
  templateUrl: 'qrScanner.html',
})
export class QrScannerPage {
  readonly SEMI_BORDER_BOX_IMG: string = SEMI_BORDER_BOX_IMG;

  constructor(
    public navCtrl: NavController, public viewCtrl: ViewController, private qrScanner: QRScanner, 
    public swalProvider: SwalProvider
  ) {}

  ionViewDidEnter() {
    this.scan();
  }

  scan() {
    this.hideBackground();
    this.qrScanner.prepare().then((status: QRScannerStatus) => {
      if (status.authorized) {
        // start scanning
        let scanSub = this.qrScanner.scan().subscribe((text: string) => {
          scanSub.unsubscribe(); // stop scanning
          this.goBack(text);
        });        
        this.qrScanner.show();
      } else {
        this.swalProvider.showInfo(ERROR_ALLOW_CAMERA, 'error');
        this.qrScanner.openSettings();
      }
    }).catch((e) => console.log('Error: ', e));
  }

  private hideBackground() {
    (window.document.querySelector('ion-app') as HTMLElement).classList.add('qrScannerPage');
  }

  private stopScanning() {
    (window.document.querySelector('ion-app') as HTMLElement).classList.remove('qrScannerPage');
    this.qrScanner.hide();
    this.qrScanner.destroy();
  }

  goBack(text: any = { closed: true }) {    
    this.viewCtrl.dismiss(text);
    this.stopScanning();
  }
}
