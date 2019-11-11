import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, ViewController, Platform } from 'ionic-angular';
import { TableProvider } from '../../providers/table/table';
import Swal from 'sweetalert2';
import { BarcodeScanner, BarcodeScannerOptions } from '@ionic-native/barcode-scanner';
import { LandingPage } from '../landing/landing';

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
  constructor(public navCtrl: NavController, public navParams: NavParams, public barcodeScanner:BarcodeScanner, public tableProvider: TableProvider,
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
