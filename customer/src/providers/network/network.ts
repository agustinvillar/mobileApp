import { Injectable } from '@angular/core';
import { Network } from '@ionic-native/network';
import { AlertController, Events } from 'ionic-angular';
import { ConnectionStatus } from '../enums';

@Injectable()
export class NetworkProvider {

  previousStatus;

  constructor(public alertCtrl: AlertController, public network: Network, public events: Events) {
    this.previousStatus = ConnectionStatus.Online;
  }

  initializeNetwork(){
    this.network.onDisconnect().subscribe(()=>{
      if(this.previousStatus == ConnectionStatus.Online){
        this.events.publish('network:offline');
      }
      this.previousStatus = ConnectionStatus.Offline;
    });
    this.network.onConnect().subscribe(()=>{
      if(this.previousStatus == ConnectionStatus.Offline){
        this.events.publish('network:online');
      }
      this.previousStatus = ConnectionStatus.Online;
    })
  }

}
