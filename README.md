# The Golden Line

![The opening frame](stills/01-golden-hour-opening.png)

An endless train ride through European-style countryside, from golden hour through sunset to dusk, with the train's lights coming on. The train, land, trees, water, sky, weather, sound and interface are all made in code. There are no image, 3D model or audio files.

## Run it

Open `index.html` in a current Chrome or Edge. It is a single self-contained file that runs straight from disk. It needs WebGPU, and it is built for an RTX 4060.

To change it:

```
pnpm install
pnpm dev        # live development server
pnpm build      # rebuilds index.html
```

## Controls

| Key or action | What it does |
|---|---|
| **C** | Director mode: cuts between the cameras every few seconds, with no interface. Made for screen recording. |
| **1** to **5** | Drone chase, trackside, viaduct, window seat, tunnel exit |
| Drag, or click to capture the mouse | Look around |
| **W** / **S** | Faster / slower |
| **H** or the camera button | Photo mode (hides the interface). Click, tap, H or Esc brings it back. |
| **M** or the speaker button | Sound on and off. Browsers hold sound until your first click or key. |
| **?** | Show the keys again |

Manual mode shows the time of day and weather, the next station and its distance, and the speed. The weather text describes the sky on screen; there is no weather simulation behind it.

Address options: `?hud=0` (no interface), `?director=1` (start in director mode), `?cam=hero` (also `drone`, `trackside`, `bridge`, `interior`, `tunnel`, `sunset`, `dusk`, `dusk-interior`), `?time=0..1` (start time of day), `?dayspeed=2` (faster day).

## The film

`sonnet-next-train.mp4` is rendered frame by frame from the ride itself: no screen recording. It is 1920×1080 at 60 fps, H.264 from the GPU's NVENC encoder, with the ride's own sound.

* `segments/`: every shot as its own clip. `segments/cut-list.txt` has the cut times and shows how to leave shots out without re-encoding.
* `stills/`: one 3840×2160 still from each shot.

Render it again (needs ffmpeg with NVENC on the PATH):

```
pnpm build
pnpm video      # the shot list is in tools/film.json
```

Each picture is drawn at 3840×2160 and scaled to 1080p. The ride and its shaders advance exactly 1/60 s per picture. The soundtrack is rendered offline from the same frames by the live sound engine, then levelled to about -14 LUFS.

## Checks

```
pnpm check                      # fixed camera screenshots next to the references (.world-check/)
pnpm perf --seconds 150         # director-mode frame timing
```

## Art direction

* **World:** an old steam passenger train on a single line through wheat fields, rivers, a stone viaduct, pine forest, tunnels, station towns and lakes.
* **Time:** golden hour to sunset to blue dusk, clear with high thin cloud and haze in the valleys.
* **Direction:** "golden-hour rail". **Dials:** realism 9, density 8, life 7.

## Credits

Built with [three.js](https://threejs.org) (MIT), Vite and Playwright.

The reference photos were used only as local visual targets while building. They are not part of the ride, and `refs/` is not committed or shipped. All are from Wikimedia Commons (licence texts: https://creativecommons.org/licenses/):

| Reference | Author | Licence |
|---|---|---|
| [Jacobite on Glenfinnan Viaduct 4](https://commons.wikimedia.org/wiki/File:Jacobite_on_Glenfinnan_Viaduct_4_20211024.jpg) | Daniel Kraft | CC BY-SA 3.0 |
| [Steam sunset at Peterborough, Nene Valley](https://commons.wikimedia.org/wiki/File:Steam_sunset_at_Peterborough,_Nene_Valley_-_panoramio.jpg) | Roger Carvell | CC BY 3.0 |
| [Jacobite on Glenfinnan Viaduct 1](https://commons.wikimedia.org/wiki/File:Jacobite_on_Glenfinnan_Viaduct_1_20211024.jpg) | Daniel Kraft | CC BY-SA 3.0 |
| [Vintage carriage, 3rd class](https://commons.wikimedia.org/wiki/File:Vintage_carriage,_3rd_class_(7819622068).jpg) | James Petts | CC BY-SA 2.0 |
| [Tunnel Merten 020](https://commons.wikimedia.org/wiki/File:Tunnel_Merten_020.jpg) | Olbertz | CC BY-SA 3.0 |
| [Sunset over Glenfinnan Viaduct](https://commons.wikimedia.org/wiki/File:Sunset_over_Glenfinnan_Viaduct,_Lochaber,_Scotland.JPG) | Tjdenholm | CC BY 4.0 |
| [Harvest Season](https://commons.wikimedia.org/wiki/File:Harvest_Season_(220341233).jpeg) | Christoph Wurst | CC BY-SA 3.0 |
| [Baureihe 35.1097 wieczór](https://commons.wikimedia.org/wiki/File:Baureihe_35.1097_wiecz%C3%B3r.jpg) | "120Hz USB type C HDMI cable cord" | CC0 |
| [60163 Tornado, 22 May 2010](https://commons.wikimedia.org/wiki/File:60163_Tornado,_22_May_2010_(6).jpg) | Paul Downey | CC BY 2.0 |
| [A passenger train crossing Ribblehead Viaduct](https://commons.wikimedia.org/wiki/File:A_passenger_train_crossing_Ribblehead_Viaduct_-_geograph.org.uk_-_2547386.jpg) | John Lucas | CC BY-SA 2.0 |

## How it compares with the photos

An independent critic panel compared every camera with these photos in two rounds. The second round found six major problems: three in the tunnel shot (staging, a cartoon-like cab, broken-looking masonry), two in the opening and drone views (thin crop, a flat model-railway look), and a train whose shadow could not be seen. A last round of fixes addressed all six. No critic round ran after it, at the owner's request, so none of those fixes is independently confirmed.

Known differences that remain:

* Steam is softer and less torn than in the photos. At the tunnel exit, some of it hangs under the arch as a separate cloud.
* The tunnel exit is a bright golden burst rather than a white-out, with no sun disc in frame.
* The train's shadow has a readable edge, but not the outline of a locomotive. The opening has two or three long shadow stripes across the wheat.
* From the drone, the ballast looks smooth and the stubble rows regular.
* Up close in the cab, the crew look like mannequins.
* Dusk coach windows are small and dim from a distance, and the trackside sky is bluer than in the references.
* Thin bright lines on wheels and trim may shimmer in the live ride. The film is supersampled, which reduces this.
