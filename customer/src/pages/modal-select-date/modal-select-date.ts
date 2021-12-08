import { Component } from '@angular/core';
import { NavController, NavParams, ViewController } from 'ionic-angular';
import moment from 'moment';
import { CalendarComponentOptions } from 'ion2-calendar';

/**
 * Generated class for the ModalSelectDatePage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-modal-select-date',
  templateUrl: 'modal-select-date.html',
})
export class ModalSelectDatePage {


  /**
   * Declare date
   */
  public date;
  /**
   * Declate type calendar
   */
  public type: string = 'string';
  /**
   * Declare options calendar
   */
  public options: CalendarComponentOptions;
  /**
   * initialize constructor
   * @param navCtrl 
   * @param viewCtrl 
   * @param navParams 
   */
  constructor(
    public navCtrl: NavController, 
    public viewCtrl: ViewController,
    public navParams: NavParams) {
      moment.locale('es-ES', {
        monthsShort: 'Ene_Feb_Mar_Abr_May_Jun_Jul_Ago_Set_Oct_Nov_Dic'.split('_')
      });
      if(this.navParams.get('selectedDate')){
        this.date=this.navParams.get('selectedDate');
      }

      this.options={
        weekdays: ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sa'],
        monthPickerFormat: ['ENE','FEB','MAR','ABR','MAY','JUN','JUL','AGO','SEP','OCT','NOV','DIC'],
        to: new Date(this.navParams.get('nextMonth')),
        daysConfig:this.navParams.get('daysConfig'),
      }

  }
  /**
   * Add day to reservation
   */
  reserve(){
    console.log(this.date);
    this.viewCtrl.dismiss(this.date);
  }
  /**
   * Update selected day
   * @param $event 
   */
  onChange($event) {
    this.date=$event;
  }
  /**
   * hide modal
   */
   dismiss() {
    this.viewCtrl.dismiss('');
  }


}
