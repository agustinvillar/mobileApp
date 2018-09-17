import { Component,ViewChild  } from '@angular/core';
import { NavController,AlertController,ViewController,NavParams,LoadingController } from 'ionic-angular';
import { ItemPage } from "../item/item";
import { ItemProvider } from "../../providers/item/item";
import { User } from "../../models/user";
import { OfferCupon } from "../../models/offerCupon";
import { UserProvider } from "../../providers/user/user";
import { OfferCuponProvider } from "../../providers/offerCupon/offerCupon";
import { mobiscroll } from '@mobiscroll/angular';

mobiscroll.settings = {
    theme: 'ios'
};

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-offer',
  templateUrl: 'offer.html'
})
export class OfferPage {
  @ViewChild('bubbleDemo')
    myRef: any;



  bubbleSettings: any = {
        display: 'bubble',
        anchor: '#show-bubble .mbsc-btn',
        layout: 'liquid',
        // buttons: [{
        //         text: 'OK',
        //     }
        //
        // ]
    };

  // items
  user: User;
  offerCupons: Array<OfferCupon>;
  fromCheckout:boolean = false;
  selectedCupon : OfferCupon;

  constructor(public nav: NavController, public itemProvider: ItemProvider, public userProvider: UserProvider,
    public offerCuponProvider: OfferCuponProvider, private alertController: AlertController,public viewCtrl: ViewController,
    public navParams: NavParams, public loadingCtrl: LoadingController) {
    offerCuponProvider.all().subscribe(offerCupons => this.offerCupons = offerCupons);
    this.user = userProvider.getCurrentUser();
    this.fromCheckout = this.navParams.get('fromCheckout');
    console.log('cupon seleccionado ', this.selectedCupon);
  }

  addCupon() {
    let prompt = this.alertController.create({
      title: 'Ingrese Código',
      message: "",
      inputs: [
        {
          name: 'code',
          value: '',
          type: 'string'
        },
      ],
      buttons: [
        {
          text: 'Cancelar',
          handler: data => {
            console.log('Cancel clicked');
          }
        },
        {
          text: 'Confirmar',
          handler: data => {
            console.log('coleccion de cupones ', this.offerCupons);
            let validCupon = this.offerCupons.find(e => e.code.toUpperCase() === data.code.toUpperCase());

            console.log('cupon: ',validCupon);
            if (validCupon == undefined){
              let alert = this.alertController.create({
                title: 'Error',
                message: 'Cupón no valido',
                buttons: [
                  {
                    text: 'OK',
                    handler: data => {
                    }
                  }
                ]
              });

              alert.present();
            }
            else{
              let sameCupon = this.user.offerCupons.find(e => e.id === validCupon.id);
              if (sameCupon == undefined){
                this.user.offerCupons.push(validCupon);
                this.userProvider.update(this.user);
              }
              else{
                  let alert = this.alertController.create({
                    title: 'Error',
                    message: 'Cupón ya utilizado',
                    buttons: [
                      {
                        text: 'OK',
                        handler: data => {
                        }
                      }
                    ]
                  });

                  alert.present();
            }
          }
            // let variations = [];
            // let size = this.size == undefined ? null : this.item.sizes[this.size];
            //
            // this.item.variations.forEach(vr => {
            //   if (vr.checked) {
            //     variations.push(vr);
            //   }
            // });

          }
        }
      ]
    });

    prompt.present();
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

  cuponInfo(cupon: OfferCupon){
    let loading = this.loadingCtrl.create({
      content: 'Cargando Cupón...'
    });

    loading.present();
    this.selectedCupon = cupon;
    console.log("Cupon seleccionado ", this.selectedCupon);
    this.myRef.instance.show();
    loading.dismiss();
  }

  // apply and hide modal
  selectCupon(cupon: OfferCupon) {
    if(this.fromCheckout){
      this.viewCtrl.dismiss(cupon);
    }

  }
}
