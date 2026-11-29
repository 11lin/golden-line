// Frame-by-frame capture for the film (used by tools/render-video.mjs; nothing here runs in normal play).
// The ride is stepped by exactly one frame per picture on a virtual clock, optionally supersampled, and
// its soundtrack is rendered offline afterwards from the same per-frame record, with the real sound engine.
import * as THREE from 'three/webgpu';
import { createEngine } from '../audio/engine.js';
import { createConsist } from '../train/consist.js';

const base64 = (blob) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result.slice(reader.result.indexOf(',') + 1));
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(blob);
});

export function createFilm({ renderer, post, world, camera, cameraman, streamer, modules, audio, state, frame, tod, step, render, compose, resume }) {
  const nodeFrame = renderer._nodes.nodeFrame;
  let saved = null;
  let job = null;
  let picture = null, pictureContext = null, master = null, masterContext = null;

  /** One animation frame does at most one ride frame, so three's once-per-frame passes stay in step. */
  function tick() {
    if (!job) return;
    const current = job;
    job = null;
    try {
      step(current.dt);
      nodeFrame.time = state.time;           // the shaders' clock is the film's clock, not the wall clock
      nodeFrame.deltaTime = current.dt;
      render();
      // The canvas must be read in the same task that drew it.
      if (current.picture) pictureContext.drawImage(renderer.domElement, 0, 0, picture.width, picture.height);
      if (current.master) masterContext.drawImage(renderer.domElement, 0, 0);
      current.resolve();
    } catch (error) {
      current.reject(error);
    }
  }

  const draw = (dt, wants = {}) => new Promise((resolve, reject) => { job = { dt, ...wants, resolve, reject }; });

  /** Everything in the streaming window is on screen: ground, water, and every queued bridge, town and tunnel. */
  const built = () => (modules.structures?.debug?.queue.length ?? 0) === 0
    && (modules.water?.debug?.info().pending ?? 0) === 0
    && streamer.isReady(world.track.zOfS(state.sFront), 1100, 2500);

  const record = (dt) => ({
    dt, time: state.time, sFront: state.sFront, speed: state.speed, shot: frame.shotId, interior: frame.interior,
    tunnel: frame.tunnelFactor, t: tod.t, cuts: cameraman.cuts, camera: cameraman.truePosition.toArray(),
    quaternion: camera.quaternion.toArray(), fov: camera.fov,
  });

  return {
    begin({ width = 1920, height = 1080, scale = 2 } = {}) {
      if (saved) throw new Error('capture is already running');
      saved = { update: nodeFrame.update, pixelRatio: renderer.getPixelRatio(), bloom: post.bloom.getResolutionScale() };
      nodeFrame.update = function () { this.frameId++; };   // time and deltaTime are set by tick()
      renderer.setPixelRatio(scale);
      renderer.setSize(width, height, false);
      renderer.captureScale = scale;                        // things sized in screen pixels keep their live size
      post.bloom.setResolutionScale(saved.bloom / scale);   // the glow keeps its size relative to the frame
      picture = new OffscreenCanvas(width, height);
      pictureContext = picture.getContext('2d', { alpha: false });
      pictureContext.imageSmoothingQuality = 'high';
      master = new OffscreenCanvas(Math.round(width * scale), Math.round(height * scale));
      masterContext = master.getContext('2d', { alpha: false });
      renderer.setAnimationLoop(tick);
      const size = renderer.getDrawingBufferSize(new THREE.Vector2());
      return { drawing: [size.x, size.y], picture: [width, height] };
    },

    /**
     * Compose a take, then draw frozen frames until nothing is left to build, so scenery cannot pop in once the
     * take is rolling, and a few more so reflections and sky light settle.
     */
    async prepare(options, settle = 24) {
      const info = await compose(options);
      let frames = 0;
      for (; frames < settle || !built(); frames++) {
        if (frames > 1500) {
          throw new Error(`the world never finished building: ${modules.structures?.debug?.queue.length} structures, ${modules.water?.debug?.info().pending} water`);
        }
        await draw(0);
      }
      for (let i = 0; i < 6; i++) await draw(0);
      return { ...info, settleFrames: frames + 6 };
    },

    /** The next picture. The first frame of a take is drawn without advancing; `still` also returns it at full size. */
    async next({ first = false, still = false } = {}) {
      const dt = first ? 0 : 1 / 60;
      await draw(dt, { picture: true, master: still });
      const state_ = record(1 / 60);
      const png = await base64(await picture.convertToBlob({ type: 'image/png' }));
      const full = still ? await base64(await master.convertToBlob({ type: 'image/png' })) : null;
      return { png, full, record: state_ };
    },

    end() {
      if (!saved) return;
      nodeFrame.update = saved.update;
      renderer.captureScale = 1;
      renderer.setPixelRatio(saved.pixelRatio);
      renderer.setSize(innerWidth, innerHeight);
      post.bloom.setResolutionScale(saved.bloom);
      saved = null;
      resume();
    },

    /**
     * The soundtrack of the takes laid end to end, 48 kHz stereo. Every join gets the same jump and cut calls
     * director mode sends, so wheels, whistle and acoustics change exactly as they do in the ride.
     * `takes` is a list of frame-record lists; `horns[n]`, if given, names a whistle call that take must have.
     * Returns interleaved 32-bit floats as base64 chunks.
     */
    async soundtrack(takes, { fps = 60, preroll = 2, horns = [] } = {}) {
      for (let waited = 0; !audio.debug?.().bank; waited += 100) {
        if (waited > 90000) throw new Error('the sound bank never arrived');
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
      const rate = 48000, quantum = 128 / rate;
      const lead = Math.round(preroll * fps);
      const first = takes[0][0];
      const frames = [];
      for (let k = -lead; k < 0; k++) {
        frames.push({ ...first, time: first.time + k / fps, sFront: first.sFront + (first.speed * k) / fps, join: false });
      }
      takes.forEach((take, n) => take.forEach((f, i) => frames.push({ ...f, join: i === 0 && n > 0, opens: i === 0, horn: i === 0 ? horns[n] : null })));

      const context = new OfflineAudioContext(2, Math.ceil((frames.length / fps) * rate), rate);
      const consist = createConsist(world.track);
      const engine = createEngine(context, { bank: audio.debug().bank, world, consist });
      const quaternion = new THREE.Quaternion(), position = new THREE.Vector3();
      const params = { t: first.t };
      const play = (f) => {
        consist.update(f.sFront, f.time, f.speed);
        if (f.join) engine.jump();
        if (f.opens) engine.cut(f.shot);
        params.t = f.t;
        const calls = engine.stats().whistles;
        engine.update({
          dt: 1 / fps, time: f.time, sFront: f.sFront, speed: f.speed, shotId: f.shot, interior: f.interior, tunnelFactor: f.tunnel,
          params, camera: { quaternion: quaternion.fromArray(f.quaternion) }, cameraTrue: position.fromArray(f.camera),
        });
        // In the ride the engine holds back if it whistled a moment ago; a take that asks for its horn gets it.
        if (f.horn && engine.stats().whistles === calls) engine.whistle(f.horn, 1.5);
      };
      engine.setLevel(1, 0.05);
      play(frames[0]);
      let failure = null;
      for (let i = 1; i < frames.length; i++) {
        // Suspend times are rounded to the render quantum; rounding up keeps them strictly increasing.
        context.suspend(Math.ceil(i / fps / quantum) * quantum).then(() => {
          try { play(frames[i]); } catch (error) { failure ||= error; }
          context.resume();
        }).catch((error) => { failure ||= error; });
      }
      const buffer = await context.startRendering();
      if (failure) throw failure;
      const from = Math.round((lead / fps) * rate);
      const length = Math.round(((frames.length - lead) / fps) * rate);
      const left = buffer.getChannelData(0), right = buffer.getChannelData(1);
      const mixed = new Float32Array(length * 2);
      for (let i = 0; i < length; i++) { mixed[i * 2] = left[from + i] || 0; mixed[i * 2 + 1] = right[from + i] || 0; }
      const chunks = [];
      const bytes = new Uint8Array(mixed.buffer);
      for (let at = 0; at < bytes.length; at += 3 << 20) chunks.push(await base64(new Blob([bytes.subarray(at, at + (3 << 20))])));
      return { rate, samples: length, stats: engine.stats(), chunks };
    },
  };
}
