import { Component } from '@angular/core';
import { Events, ViewController, Platform } from 'ionic-angular';
import { SplashScreen } from '@ionic-native/splash-screen';

@Component({
  selector: 'page-splash',
  templateUrl: 'splash.html',
})
export class SplashPage {
  readonly ANIMATION_MIN_TIME = 2300;
  readonly ANIMATION_MAX_TIME = 30000;
  readonly ANIMATION_FADE_OUT_TIME = 1000;

  animationPlayed: boolean = false;
  appLoaded: boolean = false;
  $target: HTMLElement;

  constructor(
    public splashScreen: SplashScreen,
    public viewCtrl: ViewController,
    public events: Events,
    public platform: Platform,
  ) {
    if (this.platform.is('cordova')) {
      this.events.subscribe("appLoadFinished", () => {
        this.appLoaded = true;
        this.hideAnimation();
      });
    }
  }

  async ionViewDidEnter() {
    if (this.platform.is('cordova')) {
      this.splashScreen.hide();
    }
    this.$target = document.getElementById('iso-animation');
    this.$target.classList.add('animate', 'scale-down');
    new Promise((resolve) => {
      setTimeout(() => {
        this.animationPlayed = true;
        this.hideAnimation();
        resolve(true)
      }, this.ANIMATION_MIN_TIME);
    })

    //previene que no se oculte la animacion si falla evento appLoadFinished
    new Promise((resolve) => {
      setTimeout(() => {
        this.appLoaded = true;
        this.hideAnimation();
        resolve(true)
      }, this.ANIMATION_MAX_TIME);
    });
  }

  hideAnimation() {
    if (this.appLoaded && this.animationPlayed) {
      new Promise((resolve) => {
        setTimeout(() => {
          this.viewCtrl.dismiss(null, null, { animate: false });
          resolve(true)
        }, this.ANIMATION_FADE_OUT_TIME);
      });
      if (this.$target) this.$target.classList.add('fade-out');
    }
  }
}
