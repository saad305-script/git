import {makeProject} from '@motion-canvas/core';
import autoStory from './scenes/auto-story?scene';
import intro from './scenes/intro?scene';

export default makeProject({
  scenes: [autoStory, intro],
});
