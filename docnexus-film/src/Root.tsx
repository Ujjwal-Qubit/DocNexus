import React from 'react';
import { Composition } from 'remotion';
import { DocNexusMain, DOCNEXUS_TOTAL } from './Main';

export const Root: React.FC = () => {
  return (
    <>
      <Composition
        id="DocNexusPromo"
        component={DocNexusMain}
        durationInFrames={DOCNEXUS_TOTAL}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          bgm: true,
        }}
      />
    </>
  );
};
