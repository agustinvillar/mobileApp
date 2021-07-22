import { Component, EventEmitter, Input, Output } from '@angular/core';

export enum QuantityButtonType {
  plus = 'plus',
  minus = 'minus',
}

@Component({
  selector: 'quantity-button',
  templateUrl: 'quantity-button.html',
})
export class QuantityButtonComponent {
  @Input('value') value: number;
  @Input('type') type: QuantityButtonType;
  @Input('disabled') disabled: boolean = false;
  @Output() valueChange: EventEmitter<number> = new EventEmitter<number>();

  buttonTypes = QuantityButtonType;

  constructor() {}

  add() {
    this.value++;
    this.valueChange.emit(this.value);
  }

  substract() {
    this.value--;
    this.valueChange.emit(this.value);
  }
}
