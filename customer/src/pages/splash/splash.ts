import { Component } from '@angular/core';
import { Events, ViewController } from 'ionic-angular';
import { SplashScreen } from '@ionic-native/splash-screen';

@Component({
  selector: 'page-splash',
  templateUrl: 'splash.html',
})
export class SplashPage {
  readonly ANIMATION_MIN_TIME = 1500;
  readonly ANIMATION_MAX_TIME = 30000;

  animationPlayed: boolean = false;
  appLoaded: boolean = false;
  $target: HTMLElement;

  constructor(
    public splashScreen: SplashScreen, public viewCtrl: ViewController, public events: Events
  ) { 
    this.events.subscribe("appLoadFinished", () => {
      this.appLoaded = true;
      this.hideAnimation();
    }); 
  }

  ionViewDidEnter() {
    this.splashScreen.hide();
    this.$target = document.getElementById('iso-animation');
    this.$target.classList.add('animate');

    setTimeout(() => {
      this.animationPlayed = true;
      this.hideAnimation();
    }, this.ANIMATION_MIN_TIME);

    //previene que no se oculte la animacion si falla evento appLoadFinished
    setTimeout(() => {
      this.appLoaded = true;
      this.hideAnimation();
    }, this.ANIMATION_MAX_TIME);
  }

  hideAnimation() {    
    if (this.appLoaded && this.animationPlayed) {
      if (this.$target) this.$target.classList.add('scale-out');      
      this.viewCtrl.dismiss();      
    }
  }
}
