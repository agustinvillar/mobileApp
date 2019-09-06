import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, ViewController } from 'ionic-angular';
import { SplashScreen } from '@ionic-native/splash-screen';
import * as $ from 'jquery';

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

  constructor(public navCtrl: NavController, public navParams: NavParams, public splashScreen: SplashScreen, public viewCtrl: ViewController) {
    var $target = $('#iso-animation');
    $(document).ready(function(){
        // Animo el logo cuando esté cargado
        $target.addClass('animate');

        // Este timeout es temporal.
        // Deberían ponerle la clase .scale-out una vez que esté cargada la app.
        setTimeout(function(){
            $target.addClass('scale-out');
        }, 3000)
    })
  }

  ionViewDidEnter(){
    this.splashScreen.hide();

    setTimeout(()=>{
      this.viewCtrl.dismiss();
    }, 4000);
  }

}
