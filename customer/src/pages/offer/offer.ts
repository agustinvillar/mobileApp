import { Component,ViewChild  } from '@angular/core';
import { NavController,AlertController,ViewController,NavParams,LoadingController } from 'ionic-angular';
import { ItemPage } from "../item/item";
import { ItemProvider } from "../../providers/item/item";
import { User } from "../../models/user";
import { OfferCupon } from "../../models/offerCupon";
import { UserProvider } from "../../providers/user/user";
import { OfferCuponProvider } from "../../providers/offerCupon/offerCupon";
import Swal from 'sweetalert2'
import { Cart } from '../../models/cart';
import { CartProvider } from '../../providers/cart/cart';
import { CartPage } from '../cart/cart';
import { HomePage } from '../home/home';
declare let swal: any;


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

  // items
  user: User;
  offerCupons: Array<OfferCupon>;
  userCupons:Array<OfferCupon>;
  fromCheckout:boolean = false;
  selectedCupon : OfferCupon;
  cart: Cart;

  constructor(public nav: NavController, public itemProvider: ItemProvider, public userProvider: UserProvider,
    public offerCuponProvider: OfferCuponProvider, private alertController: AlertController,public viewCtrl: ViewController,
    public navParams: NavParams, public loadingCtrl: LoadingController, public cartProvider: CartProvider) {
    offerCuponProvider.all().subscribe(offerCupons => this.offerCupons = offerCupons);
    this.user = userProvider.getCurrentUser();
    this.userCupons = this.user.offerCupons;
    if(this.userCupons){
      this.userCupons = this.user.offerCupons.filter(e => e.active);
    }
    this.fromCheckout = this.navParams.get('fromCheckout');
    console.log('cupon seleccionado ', this.selectedCupon);
    this.cart = this.cartProvider.get();
    if(this.cart.total > 0){
      Swal({
        title: '<strong>Tiene ordenes pendientes</strong>',
        type: 'info',
        html:'Debe completar las ordenes antes de salir de la pagina'+
        '<br><br><div class="swalButtonContainer"><button id="btnSubNotiCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Salir' + '</button>' +
        '<button id="btnSubNotiOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Ver mis ordenes' + '</button><br></div>',
        showCancelButton: false,
        showConfirmButton: false,
        allowEscapeKey: false,
        allowOutsideClick: false,
      });
      let btn = document.getElementById("btnSubNotiOk");
      btn.addEventListener("click", (e:Event) => {
        this.nav.push(CartPage).then(cart =>{
          this.cartProvider.get();
        })
        Swal.close();
      });
      let btn2 = document.getElementById("btnSubNotiCancel");
      btn2.addEventListener("click", (e:Event) =>{
        this.cartProvider.emptyCart();
        this.nav.setRoot(HomePage);
        Swal.close();
      });
    }
  }

  removeCoupon()
  {
    this.viewCtrl.dismiss("quitar");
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
              Swal({
                type: 'error',
                title: 'El cupón no es válido',
                showConfirmButton: false,
                timer: 1200
              });
            }
            else{
              let sameCupon;
              if(this.user.offerCupons){
                 sameCupon = this.user.offerCupons.find(e => e.id === validCupon.id);
              }else{
                this.user.offerCupons = new Array<OfferCupon>();
                this.userProvider.update(this.user);
              }
              if (sameCupon == undefined){
                this.user.offerCupons.push(validCupon);
                this.userCupons = this.user.offerCupons.filter(e => e.active);
                this.userProvider.update(this.user);
                Swal({
                  type: 'success',
                  title: 'Disfruta tu descruento',
                  showConfirmButton: false,
                  timer: 1200
                });
              }
              else{
                Swal({
                  type: 'error',
                  title: 'Cupón ya utilizado',
                  showConfirmButton: false,
                  timer: 1200
                });
            }
          }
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
    this.selectedCupon = cupon;
    console.log("Cupon seleccionado ", this.selectedCupon);
    console.log("viene de checkout ", this.fromCheckout);
    if(!this.fromCheckout){
      Swal({
      title:'<span style="color:#f14c13">Tu Cupón<span>',
      type:'info',
      html:
        '<p> Código: '+ this.selectedCupon.code + ' </p>'+
        '<p> Descripción: '+ this.selectedCupon.description  + ' </p>'+
        '<p> Descuento: $'+ this.selectedCupon.discountNumber  + ' </p>'+
        '<p> Vence: '+ this.selectedCupon.validUntil + ' </p>',
        confirmButtonText:
          '<i class="fa fa-thumbs-up"></i> Genial!',
        confirmButtonColor: '#f14c13',

  })
  }
    // this.myRef.instance.show();
    // loading.dismiss();
  }

  // apply and hide modal
  selectCupon(cupon: OfferCupon) {
    if(this.fromCheckout){
      this.viewCtrl.dismiss(cupon);
    }
  }

  deleteCupon(cupon: OfferCupon){
   cupon.active = false;
    this.userProvider.update(this.user);
  }
}
