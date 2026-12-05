import {Circle, Img, Line, Rect, Txt, makeScene2D} from '@motion-canvas/2d';
import {all, createRef, easeInOutCubic, easeOutBack, waitFor} from '@motion-canvas/core';
import storyboard from '../data/visual-storyboard.json';
import {EMPTY_STORYBOARD, type VisualStoryboard} from '../assets/storyboard';

const plan = ((storyboard as unknown as VisualStoryboard).scenes?.length
  ? storyboard
  : EMPTY_STORYBOARD) as unknown as VisualStoryboard;

export default makeScene2D(function* (view) {
  view.fill('#070b16');

  const backgroundA = createRef<Circle>();
  const backgroundB = createRef<Circle>();
  const panel = createRef<Rect>();
  const headline = createRef<Txt>();
  const kicker = createRef<Txt>();
  const description = createRef<Txt>();
  const accent = createRef<Line>();
  const visual = createRef<Img>();
  const fallback = createRef<Circle>();
  const page = createRef<Txt>();

  view.add(
    <>
      <Circle ref={backgroundA} x={-600} y={-300} size={460} fill={'#5b5cf0'} opacity={0.12}/>
      <Circle ref={backgroundB} x={620} y={320} size={520} fill={'#19c6b7'} opacity={0.09}/>
      <Rect ref={panel} width={1500} height={790} radius={48} fill={'#101a2b'} stroke={'#263a58'} lineWidth={2} opacity={0}/>
      <Txt ref={kicker} y={-270} fontFamily={'Arial'} fontSize={25} fontWeight={700} letterSpacing={5} fill={'#69dfd0'} opacity={0}/>
      <Txt ref={headline} y={-150} width={1220} fontFamily={'Arial'} fontSize={68} fontWeight={800} fill={'#f4f7ff'} textAlign={'center'} opacity={0}/>
      <Line ref={accent} points={[[-400, -45], [400, -45]]} stroke={'#7787ff'} lineWidth={7} lineCap={'round'} end={0}/>
      <Txt ref={description} y={65} width={1120} fontFamily={'Arial'} fontSize={34} fill={'#b5c3d9'} textAlign={'center'} opacity={0}/>
      <Img ref={visual} src={'/assets/placeholder.svg'} width={190} height={190} y={250} opacity={0}/>
      <Circle ref={fallback} y={250} size={150} stroke={'#6ce5d4'} lineWidth={5} fill={'#162d42'} opacity={0}/>
      <Txt ref={page} y={345} fontFamily={'Arial'} fontSize={20} fill={'#7e91ad'} opacity={0}/>
    </>,
  );

  yield* all(panel().opacity(1, 0.6), panel().scale(1, 0.6, easeOutBack));
  const scenes = plan.scenes.length ? plan.scenes : EMPTY_STORYBOARD.scenes;

  for (let index = 0; index < scenes.length; index++) {
    const item = scenes[index];
    headline().text(item.title);
    kicker().text(item.kicker);
    description().text(item.description);
    page().text(`${String(index + 1).padStart(2, '0')}  /  ${String(scenes.length).padStart(2, '0')}`);
    visual().src(item.visualUrl || '/assets/placeholder.svg');
    visual().opacity(item.visualUrl ? 0 : 0);
    fallback().opacity(item.visualUrl ? 0 : 1);

    yield* all(
      kicker().opacity(1, 0.25),
      headline().opacity(1, 0.55),
      headline().y(-170, 0.55, easeOutBack),
      accent().end(1, 0.45, easeInOutCubic),
      description().opacity(1, 0.5),
      page().opacity(1, 0.3),
      visual().opacity(item.visualUrl ? 1 : 0, 0.5),
      fallback().opacity(item.visualUrl ? 0 : 1, 0.4),
    );
    yield* waitFor(2.2);
    if (index < scenes.length - 1) {
      yield* all(
        kicker().opacity(0, 0.2),
        headline().opacity(0, 0.2),
        description().opacity(0, 0.2),
        page().opacity(0, 0.2),
        visual().opacity(0, 0.2),
        fallback().opacity(0, 0.2),
        accent().end(0, 0.2),
      );
    }
  }
  yield* waitFor(0.5);
});
