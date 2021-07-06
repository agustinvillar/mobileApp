import { Component } from '@angular/core';
import { Platform } from 'ionic-angular';
import { SocialSharing } from 'ionic-native';
import { LogProvider } from '../../providers/log/log';
import { UserProvider } from '../../providers/user/user';
import { GeneralProvider } from '../../providers/API/general/general';
import { User } from '../../models/user';
import { ErrorLog } from '../../models/ErrorLog';
import { LoadingProvider } from '../../providers/loading/loading';
import { Subscription } from 'rxjs';


@Component({
  selector: 'page-shareApp',
  templateUrl: 'shareApp.html'
})
export class ShareAppPage {
  public sendTo: any;
  user: User;
  subscription: Subscription;
  public subject: string = '¡Quiero que conozcas Menoo!';
  public message: string = '¿Pensando en salir a comer? ¿Reservar una mesa? ¿O pedir comida para llevar? ¡Usa Menoo!';
  public image: string = 'https://firebasestorage.googleapis.com/v0/b/comemosya.appspot.com/o/9a74aede-e247-42de-ba78-8c45630d9db8.jpg?alt=media&token=6b9417aa-6827-4d9f-9b46-2d81ceb744c1';
  public uri: string = 'https://comemosya.firebaseapp.com.';
  constructor(
    public loadingProvider: LoadingProvider, public platform: Platform, public logProvider: LogProvider,
    public userProvider: UserProvider, public generalProvider: GeneralProvider
  ) {
    this.subscription = userProvider.getCurrent().subscribe(user => {
      this.user = user;
    })
  }

  async shareViaEmail() {
    this.loadingProvider.present('Compartiendo...');
    await this.platform.ready();
    try {
      await SocialSharing.canShareViaEmail();
      this.loadingProvider.dismiss();
      try {
        await SocialSharing.shareViaEmail(this.message, this.subject, this.sendTo);
        console.log('Shared via Email');
      } catch (e) {
        const error: ErrorLog = {
          error: JSON.stringify(e),
          userId: this.user.email,
          page: "ShareAppPage",
          function: "shareViaEmail L51",
          module: "mobileApp"
        }
        this.logProvider.addError(error)
        this.logProvider.logErrors(error);
        this.logProvider.sendErrorViaEmail(error);
      }
    } catch (e) {
      this.loadingProvider.dismiss();
      const error: ErrorLog = {
        error: JSON.stringify(e),
        userId: this.user.email,
        page: "ShareAppPage",
        function: "payWithCash L100",
        module: "mobileApp"
      }
      this.logProvider.addError(error)
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }

  async whatsappShare() {
    try {
      await SocialSharing.shareViaWhatsApp(this.message, this.image, this.uri);
    } catch (error) {
      console.log("error sharing via whatsapp");
    }
  }

  async shareViaFacebook() {
    try {
      await SocialSharing.shareViaFacebook(this.message, this.image, this.uri);
    } catch (error) {
      console.log("error sharing via facebook");
    }
  }

  async shareViaInstagram() {
    this.loadingProvider.present('Compartiendo...');
    await this.platform.ready();
    try {
      await SocialSharing.shareViaInstagram(this.message, this.image);
      this.loadingProvider.dismiss();
    } catch (e) {
      this.loadingProvider.dismiss();
      const error: ErrorLog = {
        error: JSON.stringify(e),
        userId: this.user.email,
        page: "ShareAppPage",
        function: "shareViaInstagram L135",
        module: "mobileApp"
      }
      this.logProvider.addError(error)
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }




  async sharePicker() {
    this.loadingProvider.present('Compartiendo...');
    await this.platform.ready();
    try {
      await SocialSharing.share(this.message, this.subject, this.image, this.uri);
      this.loadingProvider.dismiss();
    } catch (e) {
      this.loadingProvider.dismiss();
      const error: ErrorLog = {
        error: JSON.stringify(e),
        userId: this.user.email,
        page: "ShareAppPage",
        function: "sharePicker L180",
        module: "mobileApp"
      }
      this.logProvider.addError(error)
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }




  async shareViaTwitter() {
    try {
      await this.platform.ready();
      await SocialSharing.canShareVia('com.apple.social.twitter', this.message, this.image, this.uri);
      try{
        await SocialSharing.shareViaTwitter(this.message, this.image, this.uri)
      }
      catch(e){
        const error: ErrorLog = {
          error: JSON.stringify(e),
          userId: this.user.email,
          page: "ShareAppPage",
          function: "shareViaTwitter L251",
          module: "mobileApp"
        }
        this.logProvider.addError(error)
        this.logProvider.logErrors(error);
        this.logProvider.sendErrorViaEmail(error);
      }
    } catch (e) {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        userId: this.user.email,
        page: "ShareAppPage",
        function: "shareViaTwitter L225",
        module: "mobileApp"
      }
      this.logProvider.addError(error)
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
    }
  }

  ionViewWillLeave() {
    if (this.subscription) this.subscription.unsubscribe();
  }
}
