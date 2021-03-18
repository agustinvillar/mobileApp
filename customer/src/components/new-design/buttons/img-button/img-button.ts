import { Component, Input } from '@angular/core';

@Component({
  selector: 'img-button',
  templateUrl: 'img-button.html'
})
export class ImgButtonComponent {
  @Input('color') color: string = 'primary';
  @Input('title') title: string = '';
  @Input('subtitle') subtitle: string = '';
  @Input('imgRoute') imgRoute: string = '';

  constructor() {}
}
