import { Component } from '@angular/core';
import { NavController, AlertController,MenuController, Menu, LoadingController, Alert, Platform } from 'ionic-angular';
import { RegisterPage } from "../register/register";
import { LoginWithMailPage } from "../loginWithMail/loginWithMail";
import { UserProvider } from "../../providers/user/user";
import { LoadingProvider } from "../../providers/loading/loading";
import firebase from 'firebase';
import { Firebase } from '@ionic-native/firebase';
import { AngularFireAuth } from 'angularfire2/auth';

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-login',
  templateUrl: 'login.html'
})
export class LoginPage {
  password: any;
  phone: string;
  showCaptcha:boolean = true;

  verificationId = '';
    code = '';
    private uid: any ;
    showCodeInput = false;
    private isDisabled: boolean=false;

    private phoneNumber: any;
    selectedCode= '+263'
    private countries: any =[
      {
          "country_code": "AR",
          "country_name": "Argentina",
          "dialling_code": "+54"
      },
      {
          "country_code": "BO",
          "country_name": "Bolivia",
          "dialling_code": "+591"
      },
      {
          "country_code": "BR",
          "country_name": "Brazil",
          "dialling_code": "+55"
      },
      {
          "country_code": "CL",
          "country_name": "Chile",
          "dialling_code": "+56"
      },
      {
          "country_code": "CO",
          "country_name": "Colombia",
          "dialling_code": "+57"
      },
      {
          "country_code": "EC",
          "country_name": "Ecuador",
          "dialling_code": "+593"
      },
      {
          "country_code": "GT",
          "country_name": "Guatemala",
          "dialling_code": "+502"
      },
      {
          "country_code": "GY",
          "country_name": "Guyana",
          "dialling_code": "+592"
      },
      {
        "country_code": "MX",
        "country_name": "Mexico",
        "dialling_code": "+52"
      },
     {
          "country_code": "PY",
          "country_name": "Paraguay",
          "dialling_code": "+595"
      },
      {
          "country_code": "PE",
          "country_name": "Peru",
          "dialling_code": "+51"
      },
      {
          "country_code": "UY",
          "country_name": "Uruguay",
          "dialling_code": "+598"
      },
      {
          "country_code": "VE",
          "country_name": "Venezuela",
          "dialling_code": "+58"
      },
      
    ];

  public recaptchaVerifier:firebase.auth.RecaptchaVerifier;

  constructor(public nav: NavController,public platform: Platform, public userProvider: UserProvider, public alertCtrl: AlertController,
              public loadingProvider: LoadingProvider,private afs: AngularFireAuth,private fireBase: Firebase,private loading:LoadingController, private menuCtrl: MenuController) {
                this.menuCtrl.swipeEnable(false);
  }

  // go to register page
  ionViewDidLoad() {

  }

  async PhoneLoginNative() {
    console.log(this.selectedCode+this.phoneNumber)
    if (this.phoneNumber){
        const loader = this.loading.create({
            content: "Sending code",
            duration: 10000
        });
        loader.present()
        this.phone = this.selectedCode+this.phoneNumber;
        this.fireBase.verifyPhoneNumber(this.phone, 60)
        
            .then((credential) => {
              console.log("mi credential", credential);

              if(this.platform.is("android")){
                this.verificationId = credential.verificationId; /**  FOR ANDROID    **/
              }else{
                this.verificationId = credential; /**  FOR IOS **/
              }

                loader.dismissAll()
                this.isDisabled = true


                this.showCodeInput = true;
            }).catch((error) => {
            this.presentAlert(error)
            loader.dismissAll()
            console.error(error)
        });
    }
    else this.presentAlert("Phone Number Cannot Be Empty")
}



async verify() {
    if (this.code){


        const loader = this.loading.create({
            content: "Verifying",
            duration: 10000

        });
        loader.present()
        let signInCredential =  await firebase.auth.PhoneAuthProvider.credential(this.verificationId,this.code);

        this.afs.auth.signInAndRetrieveDataWithCredential(signInCredential).then((success)=>{
            console.log("iddd" + success.user.uid);
            loader.dismissAll()
            this.goToLogin(success.user.uid)
        }).then().catch(er =>{
                this.presentAlert(er.message)
                loader.dismissAll()
            }

        )}

    else {
        this.presentAlert("Please enter a valid code")
    }



}


presentAlert(id) {
    let alert: Alert = this.alertCtrl.create({
        title: id,

        buttons: ['Dismiss'],

    });
    alert.present();
}


alertResend() {
    let alertt: Alert = this.alertCtrl.create({
        title: 'Resend Code',

        buttons: [{
            text: 'Cancel',
            role: 'cancel',

        },
            {
                text:'Okay',handler: data =>{
                this.PhoneLoginNative()

            }
            }],

    });
    alertt.present();
}





goToLogin(uid){

    this.nav.setRoot('HomePage',{
        uid:uid,
        phone:this.phoneNumber
    });

}

resendCode(){
    this.alertResend()
}
reEnter(){
    //Refresh the page
    this.nav.setRoot(this.nav.getActive().component);

}



  loginPhone(){
    let appVerifier = this.recaptchaVerifier;
    
    this.userProvider.login(this.phone,appVerifier);
    
    
    
  }
}
