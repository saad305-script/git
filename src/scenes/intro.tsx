import {Circle, Line, Rect, Txt, makeScene2D} from '@motion-canvas/2d';
import {
  all,
  createRef,
  easeInOutCubic,
  easeOutBack,
  waitFor,
} from '@motion-canvas/core';

export default makeScene2D(function* (view) {
  view.fill('#090d18');

  const title = createRef<Txt>();
  const subtitle = createRef<Txt>();
  const line = createRef<Line>();
  const orb = createRef<Circle>();
  const card = createRef<Rect>();

  view.add(
    <>
      <Circle
        x={-520}
        y={-250}
        size={360}
        fill={'#5b5cf0'}
        opacity={0.12}
      />
      <Circle
        x={520}
        y={240}
        size={460}
        fill={'#19c6b7'}
        opacity={0.1}
      />
      <Rect
        ref={card}
        width={1180}
        height={600}
        radius={42}
        fill={'#111a2b'}
        stroke={'#293957'}
        lineWidth={2}
        opacity={0}
        scale={0.92}
      />
      <Txt
        ref={title}
        text={'IDEAS IN MOTION'}
        fontFamily={'Arial'}
        fontSize={88}
        fontWeight={800}
        letterSpacing={5}
        fill={'#f5f7ff'}
        y={-70}
        opacity={0}
      />
      <Line
        ref={line}
        points={[[-350, 35], [350, 35]]}
        stroke={'#6c7cff'}
        lineWidth={7}
        lineCap={'round'}
        end={0}
      />
      <Txt
        ref={subtitle}
        text={'Your story, beautifully animated.'}
        fontFamily={'Arial'}
        fontSize={34}
        fill={'#aebbd4'}
        y={115}
        opacity={0}
      />
      <Circle
        ref={orb}
        x={0}
        y={220}
        size={18}
        fill={'#29d9c2'}
        shadowColor={'#29d9c2'}
        shadowBlur={30}
        opacity={0}
      />
    </>,
  );

  yield* all(
    card().opacity(1, 0.7),
    card().scale(1, 0.7, easeOutBack),
  );
  yield* all(
    title().opacity(1, 0.8),
    title().y(-95, 0.8, easeOutBack),
  );
  yield* line().end(1, 0.9, easeInOutCubic);
  yield* subtitle().opacity(1, 0.7);
  yield* all(
    orb().opacity(1, 0.4),
    orb().y(220, 0.5).to(205, 0.5),
  );
  yield* waitFor(2);
});