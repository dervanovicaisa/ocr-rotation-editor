import {
  EnvironmentInjector,
  createEnvironmentInjector,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { RotationEditorState } from './rotation-editor-state.service';

describe('RotationEditorState', () => {
  it('revokes Blob object URLs when its injector is destroyed', () => {
    const createUrl = spyOn(URL, 'createObjectURL').and.returnValue('blob:scan');
    const revokeUrl = spyOn(URL, 'revokeObjectURL').and.stub();
    const injector = createEnvironmentInjector(
      [RotationEditorState],
      TestBed.inject(EnvironmentInjector)
    );

    try {
      const state = injector.get(RotationEditorState);
      state.setPages([{ id: 'scan-1', src: new Blob(['scan']) }]);

      expect(createUrl).toHaveBeenCalled();
      expect(state.pages()[0].resolvedSrc).toBe('blob:scan');
    } finally {
      injector.destroy();
    }

    expect(revokeUrl).toHaveBeenCalledOnceWith('blob:scan');
  });
});
