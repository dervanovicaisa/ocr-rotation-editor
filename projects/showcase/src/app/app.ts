import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { OcrRotationEditor } from 'angular-image-rotation';
import type {
  AutoDetectRotation,
  OcrRotationPage,
  SavedPageRotation,
} from 'angular-image-rotation';

@Component({
  imports: [CommonModule, OcrRotationEditor],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrls: ['./app.css'],
})
export class App {
  readonly pages: readonly OcrRotationPage[] = [
    {
      id: 'skewed-scan',
      src: '/scan-skewed.svg',
    },
    {
      id: 'sideways-scan',
      src: '/scan-sideways.svg',
      rotation: 90,
    },
    {
      id: 'nearly-flat-scan',
      src: '/scan-flat.svg',
      rotation: -0.5,
    },
  ];

  readonly autoDetect: AutoDetectRotation = async (page) => {
    if (page.id === 'skewed-scan') {
      return -3.2;
    }
    if (page.id === 'nearly-flat-scan') {
      return 0.5;
    }
    return 0;
  };

  savedRotations: readonly SavedPageRotation[] | null = null;
  viewerOpen = true;

  handleSaved(rotations: readonly SavedPageRotation[]): void {
    this.savedRotations = rotations;
  }
}
