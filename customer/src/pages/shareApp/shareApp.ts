import { Component } from '@angular/core';
import { Platform,LoadingController  } from 'ionic-angular';
import { SocialSharing } from 'ionic-native';

import Swal from 'sweetalert2'
import { LogProvider } from '../../providers/log/log';
import { UserProvider } from '../../providers/user/user';
import { GeneralProvider } from '../../providers/API/general/general';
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
   public subject  : string = 'Quiero que conozcas Menoo!';
   public message  : string = 'Pensando en salir a comer? Reservar una mesa? O pedir comida para llevar? Usa Menoo!';
   public image    : string	= 'https://firebasestorage.googleapis.com/v0/b/comemosya.appspot.com/o/9a74aede-e247-42de-ba78-8c45630d9db8.jpg?alt=media&token=6b9417aa-6827-4d9f-9b46-2d81ceb744c1';
   public uri      : string	= 'https://comemosya.firebaseapp.com.';
  constructor(public loadingCtrl: LoadingController,
                public platform   : Platform, public logProvider: LogProvider, public userProvider: UserProvider,
                public generalProvider: GeneralProvider) {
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
                this.generalProvider.getServerIncremental().then(time =>{
                  this.logProvider.addError({
                    error:err,
                    date: time,
                    userId:this.userProvider.getCurrentUser().id,
                    page:"ShareAppPage",
                    function:"shareViaEmail L51",
                    module:"mobileApp"
                  }).then(a =>{
                    this.generalProvider.logErrors().then(res =>{
                      if(res){
                        return true;
                      }
                      else{
                        return false;
                      }
                    });
                    this.generalProvider.sendErrorViaEmail().then(res =>{
                      if(res){
                        return true;
                      }
                      else{
                        return false;
                      }
                    });
                  });
                });
              });
           })
           .catch((err) =>
           {
             loading.dismiss();
             this.generalProvider.getServerIncremental().then(time =>{
              this.logProvider.addError({
                error:err,
                date: time,
                userId:this.userProvider.getCurrentUser().id,
                page:"ShareAppPage",
                function:"shareViaEmail L82",
                module:"mobileApp"
              }).then(a =>{
                this.generalProvider.logErrors().then(res =>{
                  if(res){
                    return true;
                  }
                  else{
                    return false;
                  }
                });
                this.generalProvider.sendErrorViaEmail().then(res =>{
                  if(res){
                    return true;
                  }
                  else{
                    return false;
                  }
                });
              });
            });
           });
        });
     }

     whatsappShare(){
    SocialSharing.shareViaWhatsApp(this.message, this.image, this.uri)
      .then(()=>{
        console.log('Shared via whazza´p');
      },
      ()=>{
         console.log('Shared via whazza´p');
      })
  }

     shareViaFacebook(){
         SocialSharing.shareViaFacebook(this.message, this.image, this.uri)
        .then(()=>{
            console.log('Shared via facebook');
          },
          ()=>{
             console.log('failed facebook');
          });
      }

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
             this.generalProvider.getServerIncremental().then(time =>{
              this.logProvider.addError({
                error:err,
                date: time,
                userId:this.userProvider.getCurrentUser().id,
                page:"ShareAppPage",
                function:"shareViaInstagram L151",
              }).then(a =>{
                this.generalProvider.logErrors().then(res =>{
                  if(res){
                    return true;
                  }
                  else{
                    return false;
                  }
                });
                this.generalProvider.sendErrorViaEmail().then(res =>{
                  if(res){
                    return true;
                  }
                  else{
                    return false;
                  }
                });
              });
            });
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
             this.generalProvider.getServerIncremental().then(time =>{
              this.logProvider.addError({
                error:err,
                date: time,
                userId:this.userProvider.getCurrentUser().id,
                page:"ShareAppPage",
                function:"sharePicker L204",
                module:"mobileApp"
              }).then(a =>{
                this.generalProvider.logErrors().then(res =>{
                  if(res){
                    return true;
                  }
                  else{
                    return false;
                  }
                });
                this.generalProvider.sendErrorViaEmail().then(res =>{
                  if(res){
                    return true;
                  }
                  else{
                    return false;
                  }
                });
              });
            });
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
                this.generalProvider.getServerIncremental().then(time =>{
                  this.logProvider.addError({
                    error:err,
                    date: time,
                    userId:this.userProvider.getCurrentUser().id,
                    page:"ShareAppPage",
                    function:"shareViaTwitter L257",
                    module:"mobileApp"
                  }).then(a =>{
                    this.generalProvider.logErrors().then(res =>{
                      if(res){
                        return true;
                      }
                      else{
                        return false;
                      }
                    });
                    this.generalProvider.sendErrorViaEmail().then(res =>{
                      if(res){
                        return true;
                      }
                      else{
                        return false;
                      }
                    });
                  });
                });
              });

           });

        })
        .catch((err) =>
        {
          this.generalProvider.getServerIncremental().then(time =>{
            this.logProvider.addError({
              error:err,
              date: time,
              userId:this.userProvider.getCurrentUser().id,
              page:"ShareAppPage",
              function:"shareViaTwitter L291",
              module:"mobileApp"
            }).then(a =>{
              this.generalProvider.logErrors().then(res =>{
                if(res){
                  return true;
                }
                else{
                  return false;
                }
              });
              this.generalProvider.sendErrorViaEmail().then(res =>{
                if(res){
                  return true;
                }
                else{
                  return false;
                }
              });
            });
          });
        });
     }
 }
