import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class RotateLibService {
  images: Array<{ page: number; angle: number }> = [];

  constructor() {}

  isInt(n: number): boolean {
    return Number(n) === n && n % 1 === 0;
  }

  calculateNoForMod(no: number): number {
    if (no > 0 && no < 90) {
      return 90;
    } else if (no > 90 && no < 180) {
      return 180;
    } else if (no > 180 && no < 270) {
      return 270;
    } else if (no > 270 && no < 360) {
      return 360;
    } else {
      return 0;
    }
  }

  handleOnSave(file: any): { fileId: string; images: any } {
    const payload = {
      fileId: file?._id,
      images: this.images.filter(
        (el) => JSON.stringify(el) !== 'empty' && el.angle !== 0
      ),
    };
    return payload;
  }
}
