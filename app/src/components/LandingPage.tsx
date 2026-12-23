import React, { useEffect, useRef } from 'react';

interface LandingPageProps {
  onLaunchStudio: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onLaunchStudio }) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      if (event.data && event.data.type === 'SDS_OPEN_STUDIO') {
        onLaunchStudio();
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onLaunchStudio]);

  return (
    <div className="fixed inset-0 z-[100] bg-white">
      <iframe
        ref={iframeRef}
        src="/landing.html"
        title="HyperDesign — SystemDesignSimulation"
        className="w-full h-full border-0 block"
      />
    </div>
  );
};
