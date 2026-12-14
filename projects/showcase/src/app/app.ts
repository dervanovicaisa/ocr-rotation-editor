import { CommonModule, DOCUMENT } from '@angular/common';
import { Component, TemplateRef, effect, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { OcrRotationEditor } from 'ocr-rotation-editor';
import type {
  AutoDetectRotation,
  OcrRotationPage,
  SavedPageRotation,
} from 'ocr-rotation-editor';

@Component({
  imports: [CommonModule, MatButtonModule, MatButtonToggleModule, MatDialogModule, OcrRotationEditor],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrls: ['./app.css'],
})
export class App {
  private readonly document = inject(DOCUMENT);
  readonly dialog = inject(MatDialog);
  readonly theme = signal<'light' | 'dark' | 'auto'>('light');

  constructor() {
    effect(() => {
      const theme = this.theme();
      this.document.body.style.colorScheme = theme === 'auto' ? 'light dark' : theme;
    });
  }

  openDialog(template: TemplateRef<unknown>): void {
    this.dialog.open(template, {
      width: 'min(1100px, 96vw)',
      maxWidth: '96vw',
      height: 'min(800px, 96vh)',
      maxHeight: '96vh',
      ariaLabel: 'Scan deskew editor',
    });
  }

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
