import { Component } from '@angular/core';
import { NavController, NavParams, ViewController, Platform } from 'ionic-angular';
import { TableProvider } from '../../providers/table/table';
import { BarcodeScanner, BarcodeScannerOptions } from '@ionic-native/barcode-scanner';

/**
 * Generated class for the ModalqrPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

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
    this.scan();
    this.platform.registerBackButtonAction(() =>{
      if(this.navCtrl.canGoBack()){
        this.navCtrl.pop();
      }
    })
  }
  scan(){
    this.options = {
      prompt : "Scan your barcode ",
      showTorchButton: true
  }
    this.barcodeScanner.scan(this.options).then(barcodeData => {
      let data = {'barcodeData': barcodeData};
      this.viewCtrl.dismiss(data);
    });
  }
}
