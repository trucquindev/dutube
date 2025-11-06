import React from 'react';
import VideosSections from '../sections/videos-sections';

const StudioView = () => {
  return (
    <div className="flex flex-col gap-y-6 pt-2.5">
      <div className="px-4">
        <h1 className="text-2xl font-bold">Chanel content</h1>
        <p className="text-sm text-muted-foreground">
          Manage your chanel content and videos
        </p>
      </div>
      <VideosSections />
    </div>
  );
};

export default StudioView;
