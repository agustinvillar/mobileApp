import { Injectable } from '@angular/core';
import { Loading, LoadingController } from "ionic-angular";

@Injectable()
export class LoadingProvider {
  private loading: Loading;

  constructor(public loadingCtrl: LoadingController) { }

  present(message?: string, logoAnimation?: boolean) {
    if (!this.loading) {
      let opts = {};
      if (logoAnimation === false) { 
        opts = {
          content: message
        }    
      } else {
        opts = {
          spinner: 'hide',
          content: this.getLogoAnimation(),
          cssClass: 'logo-animation-loader'
        }      
      }
      this.loading = this.loadingCtrl.create(opts);
      try{
        return this.loading.present();    
      }catch(err){

      }
    }
  }

  getLogoAnimation() {
    return '<div id="iso-animation" class="viewport animate">'+
        '<div class="holder">'+
            '<div class="logo-scale">'+
                '<div class="logo animated">'+
                    '<div class="letter animated"></div>'+
                    '<div class="tools-holder animated">'+
                        '<div class="tools"></div>'+
                    '</div>'+
                '</div>'+
            '</div>'+
        '</div>'+
    '</div>';
  }

  async dismiss() {
    if (this.loading) { 
      try{
        await this.loading.dismiss(); 
        this.loading = null;
      }catch(err){

      }
    }
  }
}
