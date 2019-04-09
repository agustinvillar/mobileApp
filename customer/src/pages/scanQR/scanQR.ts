import { Component , OnInit} from '@angular/core';
import { IonicPage, NavController, NavParams, ViewController } from 'ionic-angular';
import { QRScanner, QRScannerStatus } from '@ionic-native/qr-scanner/ngx';



@Component({
  selector: 'page-scanQR',
  templateUrl: 'scanQR.html',
})
export class scanQRPage implements OnInit{

  constructor(public navCtrl: NavController, public navParams: NavParams,private qrScanner: QRScanner, private viewCtrl:ViewController) {


  }

  ionViewDidLoad() {
    console.log('ionViewDidLoad QrPage');
  }

  ngOnInit(){

  }

  qrscanner(onDone){

    // Optionally request the permission early
    this.qrScanner.prepare()
      .then((status: QRScannerStatus) => {
        if (status.authorized) {
          // camera permission was granted
          alert('authorized');

          // start scanning
          let scanSub = this.qrScanner.scan().subscribe((text: string) => {
            console.log('Scanned something', text);
            alert(text);
            this.qrScanner.hide(); // hide camera preview
            scanSub.unsubscribe(); // stop scanning
            this.navCtrl.pop();
          });

          this.qrScanner.resumePreview();

          // show camera preview
          this.qrScanner.show()
          .then((data : QRScannerStatus)=> {
            alert(data.showing);
          },err => {
            alert(err);

          });

          // wait for user to scan something, then the observable callback will be called

        } else if (status.denied) {
          alert('denied');
          // camera permission was permanently denied
          // you must use QRScanner.openSettings() method to guide the user to the settings page
          // then they can grant the permission from there
        } else {
          // permission was denied, but not permanently. You can ask for permission again at a later time.
          alert('else');
        }
      })
      .catch((e: any) => {
        alert('Error is' + e);
      });

  

  }
   onDone(err, status){
    if (err) {
     // here we can handle errors and clean up any loose ends.
     console.error(err);
    }
    if (status.authorized) {
      // W00t, you have camera access and the scanner is initialized.
    } else if (status.denied) {
     // The video preview will remain black, and scanning is disabled. We can
     // try to ask the user to change their mind, but we'll have to send them
     // to their device settings with `QRScanner.openSettings()`.
    } else {
      // we didn't get permission, but we didn't get denied. (On Android, a denial
      // isn't permanent unless the user checks the "Don't ask again" box.)
    }
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }
}