import { Injectable } from '@angular/core';
import { Events } from 'ionic-angular';
import { CommonCodeProvider } from '../commonCode/commonCode';
const MINUTE = 1000;
const SIXTY = 60;
const MINUTE_INTERVAL = MINUTE * SIXTY;
const HOUR_INTERVAL = MINUTE * SIXTY * SIXTY;


@Injectable()
export class IntervalsProvider {

  constructor(public commonCodeProvider: CommonCodeProvider, public events: Events) {

  }

  init() {
    this.minuteInterval();
    // this.hourInterval();
  }

  async minuteInterval() {
    new Promise((resolve) => {
      this.commonCodeProvider.setInterval(() => {
        this.events.publish("IntervalOneMinute");
        resolve(true);
      }, MINUTE_INTERVAL);
    });
  }

  async hourInterval() {
    new Promise((resolve) => {
      this.commonCodeProvider.setInterval(() => {
        this.events.publish("IntervalOneHour");
        resolve(true);
      }, HOUR_INTERVAL);
    });
  }

}