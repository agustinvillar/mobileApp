import { Component } from '@angular/core';
import { NavController, NavParams, ViewController } from 'ionic-angular';
import { SplashScreen } from '@ionic-native/splash-screen';

/**
 * Generated class for the SplashPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-splash',
  templateUrl: 'splash.html',
})
export class SplashPage {
  constructor(public navCtrl: NavController, public navParams: NavParams, public splashScreen: SplashScreen,
    public viewCtrl: ViewController) {
  }

  ionViewDidEnter() {
    var $target = document.getElementById('iso-animation');
    // Animo el logo cuando esté cargado
    $target.classList.add('animate');

    // Este timeout es temporal.
    // Deberían ponerle la clase .scale-out una vez que esté cargada la app.
    setTimeout(() => {
      $target.classList.add('scale-out');
    }, 3000);

    this.splashScreen.hide();

    setTimeout(() => {
      this.viewCtrl.dismiss();
    }, 4000);
  }

}
