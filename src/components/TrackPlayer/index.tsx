"use client";

import clsx from "clsx";
import Image from "next/image";
import { useState } from "react";
import AudioPlayer from "react-h5-audio-player";
import "react-h5-audio-player/lib/styles.css";
import ClientOnly from "../shared/ClienOnly";

const COVER_URL =
  "https://i.scdn.co/image/ab67616d0000b2737b588bf0555bde606f8b27c7";

/** The favorite-song card: spinning cover art while the track plays. */
const TrackPlayer = ({ coverAlt }: { coverAlt: string }) => {
  const [isPlay, setIsPlay] = useState(false);
  return (
    <article className="flex w-full xs:flex-col md:flex-row gap-6 border items-center p-5 border-solid h-max border-border rounded-lg">
      <Image
        src={COVER_URL}
        width={200}
        height={200}
        alt={coverAlt}
        className={clsx("rounded-full", { ["rotating-image"]: isPlay })}
      />
      <div className="w-full flex flex-col">
        <h3 className="text-custom-3xl-bold text-t-primary">BAND4BAND</h3>
        <p className="text-custom-xl-semi-bold text-t-secondary">
          Central Cee (feat. Lil Baby)
        </p>
        <ClientOnly>
          <AudioPlayer
            src="/tracks/BAND4BAND.mp3"
            style={{
              boxShadow: "none",
              paddingLeft: 0,
              paddingRight: 0,
              marginTop: 30,
              backgroundColor: "inherit",
            }}
            onPlay={() => setIsPlay(true)}
            onPause={() => setIsPlay(false)}
            customAdditionalControls={[]}
            customVolumeControls={[]}
          />
        </ClientOnly>
      </div>
    </article>
  );
};

export default TrackPlayer;
