import type { Save } from "./save";
import { calendar } from "./calendar";
// Local filtered noise only. No recorded samples, pitches or microphone routing.
export function ambience(p: Save) {
  let context: AudioContext | undefined,
    noise: AudioBuffer,
    wind: GainNode,
    rain: GainNode,
    water: GainNode,
    pan: StereoPannerNode;
  const o = p.options;
  function effect(
    freq: number,
    duration: number,
    volume: number,
    out?: AudioNode,
  ) {
    const c = context!;
    const source = c.createBufferSource(),
      filter = c.createBiquadFilter(),
      gain = c.createGain();
    source.buffer = noise;
    source.loop = true;
    filter.type = "bandpass";
    filter.frequency.value = freq;
    gain.gain.value = volume;
    source
      .connect(filter)
      .connect(gain)
      .connect(out || c.destination);
    source.start(0, Math.random());
    if (duration) {
      gain.gain.exponentialRampToValueAtTime(0.00001, c.currentTime + duration);
      source.stop(c.currentTime + duration);
    }
    return gain;
  }
  function activate() {
    if (!window.AudioContext) return;
    if (!context) {
      const c = (context = new AudioContext());
      noise = c.createBuffer(1, c.sampleRate * 3, c.sampleRate);
      const samples = noise.getChannelData(0);
      for (let j = 0; j < samples.length; j++)
        samples[j] = Math.random() * 2 - 1;
      pan = c.createStereoPanner();
      pan.connect(c.destination);
      wind = effect(230, 0, 0);
      rain = effect(3800, 0, 0);
      water = effect(980, 0, 0, pan);
    }
    if (context.state === "suspended") void context.resume();
  }
  document.addEventListener("pointerdown", activate);
  document.addEventListener("keydown", activate);
  document.addEventListener("click", (e) => {
    if (context && e.target instanceof HTMLButtonElement)
      effect(1450, 0.075, 0.09 * o.ui + 0.00001);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) void context?.suspend();
    else void context?.resume();
  });
  let walked = 0;
  return (distance: number) => {
    if (!context) return;
    const time = context.currentTime,
      v = o.environment;
    wind.gain.setTargetAtTime(
      (0.07 + 0.025 * Math.sin(time * 0.78)) * v,
      time,
      0.4,
    );
    rain.gain.setTargetAtTime(
      calendar(p.minutes).weather === "Rain" ? 0.068 * v : 0,
      time,
      0.25,
    );
    water.gain.setTargetAtTime(
      Math.max(0, 1 - Math.hypot(p.x - 21, p.z - 1) / 10) * 0.18 * v,
      time,
      0.3,
    );
    pan.pan.value = Math.cos(p.view.yaw) * 0.75;
    walked += distance;
    if (walked > (p.riding ? 1.1 : 0.78)) {
      walked = 0;
      effect(
        (p.riding ? 540 : 155) + Math.random() * 75,
        0.17,
        v * 0.62 + 0.00001,
      );
    }
  };
}
