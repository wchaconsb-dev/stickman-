import {Composition} from 'remotion';
import {Short, totalFrames} from './Short';
import {VIDEO} from './script';

export const Root: React.FC = () => (
  <Composition id="Short" component={Short} durationInFrames={totalFrames()} fps={VIDEO.fps} width={1080} height={1920} />
);
