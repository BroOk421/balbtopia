#!/bin/bash
# Picture Machine videos (world/citymachine.js PIC_BG `vid`): crops the owner's video to the pictures' shape
# (1620 x 971), makes an HD (3240 x 1942) and an SD (1620 x 970) mp4 with no sound, sharpened a little (the sources are
# softer than the still pictures), with the loop baked in so the restart can't be seen:
#   fade     (default) the last 2 s cross-fade into the first 2 s. Only good when the end looks like the start: if they
#            differ a lot, the two pictures over each other look broken (owner, Alpine Dawn: "nagco-corrupt").
#   pingpong plays forward then backward (twice as long a file, but no frames are ever mixed).
# Usage, from the repo root: bash art-source/background/picvid_cut.sh <video.mp4> <name> [fade|pingpong] [fade seconds, 2]
# (a short fade, e.g. 1, when the end looks unlike the start: the mixed moment is over quickly; Alpine Dawn uses 1)
# (writes www/assets/background/vid_<name>_hd.mp4 + vid_<name>.mp4)
set -e
SRC="$1"; NAME="$2"; MODE="${3:-fade}"; F="${4:-2}"
read W H T < <(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -show_entries format=duration -of csv=p=0 "$SRC" | tr ',\n' '  ') || true  # (no newline at the end: read says 1)
CW=$(python3 -c "print(min($W, int($H*1620/971)//2*2))"); CH=$(python3 -c "print(min($H, int($CW*971/1620)//2*2))")
TMP=$(mktemp -d)
# (owner, Jan 1 2027: "parang lumabo") same sizes as the still pictures, low crf, contrast-adaptive + unsharp sharpening
for spec in "_hd 3240 1942" "_ 1620 970"; do
  set -- $spec
  SUF=${1%_}; SW=$2; SH=$3
  PRE="crop=$CW:$CH,scale=$SW:$SH:flags=lanczos,cas=0.7,unsharp=7:7:1.2:5:5:0,fps=30"
  OUT="www/assets/background/vid_${NAME}${SUF}.mp4"
  ENC="-an -c:v libx264 -preset slow -tune film -pix_fmt yuv420p -movflags +faststart"
  if [ "$MODE" = pingpong ]; then
    Q=$([ -n "$SUF" ] && echo 22 || echo 23)
    ffmpeg -v error -y -i "$SRC" -vf "$PRE" -an -c:v libx264 -preset veryfast -crf 8 "$TMP/fwd.mkv"
    N=$(ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets -of csv=p=0 "$TMP/fwd.mkv")
    # backward, one second at a time (a whole HD video reversed at once does not fit in memory)
    : > "$TMP/list.txt"; echo "file '$TMP/fwd.mkv'" >> "$TMP/list.txt"
    k=$(( (N - 1) / 30 ))
    while [ $k -ge 0 ]; do
      ffmpeg -v error -y -i "$TMP/fwd.mkv" -vf "trim=start_frame=$((k*30)):end_frame=$((k*30+30)),setpts=PTS-STARTPTS,reverse" -an -c:v libx264 -preset veryfast -crf 8 "$TMP/rev_$k.mkv"
      echo "file '$TMP/rev_$k.mkv'" >> "$TMP/list.txt"
      k=$((k-1))
    done
    ffmpeg -v error -y -f concat -safe 0 -i "$TMP/list.txt" -vf "setpts=N/30/TB" -r 30 $ENC -crf $Q "$OUT"
    rm -f "$TMP"/*.mkv
  else
    Q=$([ -n "$SUF" ] && echo 24 || echo 23)
    # frame-exact (see picvid_loop.py: the last frame is the one just before the first)
    python3 art-source/background/picvid_loop.py "$SRC" "$OUT" "${PRE%,fps=30}" $SW $SH $F $Q
  fi
done
rm -rf "$TMP"
