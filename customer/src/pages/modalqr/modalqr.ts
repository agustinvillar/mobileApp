import { Component } from '@angular/core';
import { NavController, ViewController, Platform } from 'ionic-angular';
import { BarcodeScanner, BarcodeScannerOptions } from '@ionic-native/barcode-scanner';

@Component({
  selector: 'page-modalqr',
  templateUrl: 'modalqr.html',
})
export class ModalqrPage {
  options: BarcodeScannerOptions;
  scanData: {};
  barcodeData: any;

  constructor(public navCtrl: NavController, public barcodeScanner: BarcodeScanner,
    public viewCtrl: ViewController, public platform: Platform) {
      this.modalQrMain();
  }

  modalQrMain(){
    this.scan();
    this.platform.registerBackButtonAction(() => {
      if (this.navCtrl.canGoBack()) {
        this.navCtrl.pop();
      }
    })
  }

  scan() {
    this.options = {
      prompt: "Scan your barcode ",
      showTorchButton: true
    }
    this.barcodeScanner.scan(this.options).then(barcodeData => {
      let data = { 'barcodeData': barcodeData };
      this.viewCtrl.dismiss(data);
    });
  }
}
