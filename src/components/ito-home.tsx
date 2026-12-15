import IPhone from "./iphone";

// Home page card for ito: the app on a phone playing a collection back, with pieces of
// that collection floating just outside it, drawn the way the app draws them: a post
// (photo, caption and time) and a song chip.
//
// Everything comes from the "nara🤍" collection in the playback recording: the screen plays
// the collection back, the post is one of its posts (photo IMG_6732, posted Jul 24), and the
// chip is one of its songs.

const DIR = "/images/work/ito";

export default function ItoHome() {
  return (
    // Same box height as Cooper's card, so the two read as a set.
    // On small screens the phone shrinks and the memories tuck in closer, so they fit.
    <div className="w-full flex justify-center items-center py-[1.5rem] md:py-[2rem] h-[calc(28.74rem_+_10vw)] md:h-[calc(36.95rem_+_6vw)]">
      <div className="relative h-[78%] md:h-full aspect-[1260/2576]">
        <IPhone
          src={`${DIR}/collection-playback.mp4`}
          poster={`${DIR}/collection-playback-poster.jpg`}
          className="h-full"
        />

        {/* A post, left: the app's feed post (digital_journal PostView.tsx) on its #141414
            board: the photo with square corners (PHOTO_RADIUS 0), then PostCaption, the
            caption 13/16 at weight 300 in white, the time 12/14 at 300 in #999, 4pt apart,
            16pt under the photo, inset 4pt. In em over the 13pt caption, like the chip. */}
        <div
          className="ito-float absolute left-[-50%] md:left-[-78%] top-[20%] w-[15em] md:w-[17em] rotate-[-4deg] text-[9px] md:text-[clamp(11px,1.05vw,15px)]"
          style={{ animationDelay: "-1.2s" }}
        >
          <div className="bg-[#141414] p-[0.62em] pb-[0.9em] rounded-[0.3em] shadow-[0_0.75rem_1.5rem_-0.5rem_rgba(0,0,0,0.35)] font-[system-ui,-apple-system,sans-serif]">
            <img
              src={`${DIR}/home-post.jpg`}
              alt=""
              className="w-full aspect-[900/506] object-cover bg-[rgba(120,120,120,0.2)]"
            />
            <div className="flex flex-col gap-[0.31em] pt-[1.23em] px-[0.31em]">
              <p className="text-white font-light text-[1em] leading-[1.23]">
                ok breakdancer (she fell off the chair a few seconds later)
              </p>
              <p className="text-[#999999] font-light text-[0.923em] leading-[1.167]">
                Jul 24 · 12:32pm
              </p>
            </div>
          </div>
        </div>

        {/* Song chip, right: the app's own SongChip (digital_journal
            src/components/feed/SongChip.tsx) in its playing state, cover, sound bars, then
            "title, artist" on one line, cut off with an ellipsis as in the app. Sizes are the
            app's (in pt, over its 13pt text) as em, so the chip scales with its font size. */}
        <div
          className="ito-float absolute right-[-40%] md:right-[-62%] top-[26%] rotate-[3deg] text-[10px] md:text-[clamp(12px,1.05vw,15px)]"
          style={{ animationDelay: "-3s" }}
        >
          <div className="flex items-center gap-[0.46em] h-[2.615em] px-[0.77em] max-w-[10em] md:max-w-[16em] rounded-full bg-[#282828] shadow-[0_0.75rem_1.5rem_-0.5rem_rgba(0,0,0,0.35)]">
            <img
              src={`${DIR}/home-song-art.jpg`}
              alt=""
              className="size-[1.385em] shrink-0 rounded-[0.46em] object-cover"
            />
            <span className="flex items-end gap-[0.115em] h-[0.77em] shrink-0" aria-hidden>
              {[
                { ms: 420, delay: 0 },
                { ms: 300, delay: 120 },
                { ms: 520, delay: 60 },
              ].map((bar, i) => (
                <span
                  key={i}
                  className="ito-eq w-[0.154em] h-full rounded-full bg-white origin-bottom"
                  style={{ animationDuration: `${bar.ms}ms`, animationDelay: `${bar.delay}ms` }}
                />
              ))}
            </span>
            <span className="truncate text-white leading-[1.23] font-[system-ui,-apple-system,sans-serif]">
              大展鴻圖(Blueprint Supreme), 攬佬SKAI ISYOURGOD
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}
