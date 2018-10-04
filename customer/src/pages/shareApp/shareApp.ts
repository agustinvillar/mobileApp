import { Component } from '@angular/core';
import { NavController, AlertController, Platform,LoadingController  } from 'ionic-angular';
import { SocialSharing } from 'ionic-native';

import Swal from 'sweetalert2'
declare let swal: any;

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-shareApp',
  templateUrl: 'shareApp.html'
})
export class ShareAppPage {
  public sendTo   : any;
   public subject  : string = 'Quiero que conozcas Morfi!';
   public message  : string = 'Pensando en salir a comer? Reservar una mesa? O pedir comida para llevar? Usa Morfi!';
   public image    : string	= 'https://firebasestorage.googleapis.com/v0/b/comemosya.appspot.com/o/9a74aede-e247-42de-ba78-8c45630d9db8.jpg?alt=media&token=6b9417aa-6827-4d9f-9b46-2d81ceb744c1';
   public uri      : string	= 'https://comemosya.firebaseapp.com.';
  constructor(public navCtrl    : NavController, public loadingCtrl: LoadingController,
                public platform   : Platform) {
  }

  shareViaEmail()
     {
       let loading = this.loadingCtrl.create({
         content: 'Compartiendo...'
       });

       loading.present();
        this.platform.ready()
        .then(() =>
        {
           SocialSharing.canShareViaEmail()
           .then(() =>
           {
             loading.dismiss();
              SocialSharing.shareViaEmail(this.message, this.subject, this.sendTo)
              .then((data) =>
              {
                 console.log('Shared via Email');
              })
              .catch((err) =>
              {
                 console.log('Not able to be shared via Email');
              });
           })
           .catch((err) =>
           {
             loading.dismiss();
              console.log('Sharing via Email NOT enabled');
           });
        });
     }

     whatsappShare(){
    SocialSharing.shareViaWhatsApp(this.message, this.image, this.uri)
      .then(()=>{
        alert("Success");
      },
      ()=>{
         alert("failed")
      })
  }

     shareViaFacebook(){
         SocialSharing.shareViaFacebook(this.message, this.image, this.uri)
        .then(()=>{
            alert("Success");
          },
          ()=>{
             alert("failed")
          });
      }
        // this.platform.ready()
        // .then(() =>
        // {
        //    SocialSharing.canShareVia('com.apple.social.facebook', this.message, this.image, this.uri)
        //    .then((data) =>
        //    {
        //
        //       SocialSharing.shareViaFacebook(this.message, this.image, this.uri)
        //       .then((data) =>
        //       {
        //          console.log('Shared via Facebook');
        //       })
        //       .catch((err) =>
        //       {
        //          console.log('Was not shared via Facebook');
        //       });
        //
        //    })
        //    .catch((err) =>
        //    {
        //       console.log('Not able to be shared via Facebook');
        //    });
        //
        // });
     // }




     shareViaInstagram()
     {
       let loading = this.loadingCtrl.create({
         content: 'Compartiendo...'
       });
        this.platform.ready()
        .then(() =>
        {

           SocialSharing.shareViaInstagram(this.message, this.image)
           .then((data) =>
           {
             loading.dismiss();
              console.log('Shared via shareViaInstagram');
           })
           .catch((err) =>
           {
             loading.dismiss();
              console.log('Was not shared via Instagram');
           });

        });
     }




     sharePicker()
     {
       let loading = this.loadingCtrl.create({
         content: 'Compartiendo...'
       });
        this.platform.ready()
        .then(() =>
        {

           SocialSharing.share(this.message, this.subject, this.image, this.uri)
           .then((data) =>
           {
             loading.dismiss();
              console.log('Shared via SharePicker');
           })
           .catch((err) =>
           {
             loading.dismiss();
              console.log('Was not shared via SharePicker');
           });

        });
     }




     shareViaTwitter()
     {
        this.platform.ready()
        .then(() =>
        {

           SocialSharing.canShareVia('com.apple.social.twitter', this.message, this.image, this.uri)
           .then((data) =>
           {

              SocialSharing.shareViaTwitter(this.message, this.image, this.uri)
              .then((data) =>
              {
                 console.log('Shared via Twitter');
              })
              .catch((err) =>
              {
                 console.log('Was not shared via Twitter');
              });

           });

        })
        .catch((err) =>
        {
           console.log('Not able to be shared via Twitter');
        });
     }
 }
