import { Component, Input } from '@angular/core';

@Component({
  selector: 'square-img-button',
  templateUrl: 'square-img-button.html',
})
export class SquareImgButtonComponent {
  @Input('color') color: string = 'color-primary';
  @Input('title') title: string = '';
  @Input('subtitle') subtitle: string = '';
  @Input('imgRoute') imgRoute: string = '';

  constructor() {}
}
