declare const VOICE_BANK: Record<
  string,
  {
    speaker: string;
    ps: string;
    status: string;
    src?: string;
    performer?: string;
  }
>;
import type { Card } from "./school";
let player: HTMLAudioElement | undefined,
  rec: MediaRecorder | undefined,
  session = 0;
export function stop() {
  session++;
  window.speechSynthesis?.cancel();
  player?.pause();
  if (rec?.state === "recording") rec.stop();
  rec?.stream.getTracks().forEach((t) => t.stop());
}
export function practice(card: Card, volume: number) {
  const el = document.querySelector<HTMLElement>("#speech")!;
  el.innerHTML =
    '<button id="listen">Replay voice</button><button id="record">Record 4 seconds</button><p id="status">No verified audio. Device voice is provisional. Microphone playback stays here.</p>';
  const status = (t: string) => (el.querySelector("#status")!.textContent = t);
  const recording = VOICE_BANK[card.id];
  const local = recording?.ps === card.ps ? recording.src : undefined;
  if (local)
    status(
      "Reviewed take • " +
        recording.performer +
        " • Microphone playback stays local.",
    );
  el.querySelector<HTMLButtonElement>("#listen")!.onclick = () => {
    stop();
    if (local) {
      player = new Audio(local);
      player.volume = volume;
      player.play().catch(() => status("Recording unavailable."));
      return;
    }
    const voice = window.speechSynthesis
      ?.getVoices()
      .find((v) => v.localService && /^ps(-|$)/i.test(v.lang));
    if (!voice) return status("No local Pashto voice. Use the text for now.");
    const u = new SpeechSynthesisUtterance(card.ps);
    u.lang = voice.lang;
    u.voice = voice;
    u.volume = volume;
    u.onerror = () => status("Playback unavailable.");
    status("Provisional device voice • " + voice.name);
    speechSynthesis.speak(u);
  };
  el.querySelector<HTMLButtonElement>("#record")!.onclick = async () => {
    stop();
    const id = session;
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (id !== session) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const mic = (rec = new MediaRecorder(stream));
      mic.ondataavailable = (e) => {
        mic.stream.getTracks().forEach((t) => t.stop());
        if (session !== id) return;
        const url = URL.createObjectURL(e.data);
        const audio = (player = new Audio(url));
        audio.volume = volume;
        audio.onended =
          audio.onerror =
          audio.onpause =
            () => URL.revokeObjectURL(url);
        audio.play().catch(() => status("Playback unavailable."));
        status("Compare by ear. No score or upload.");
      };
      mic.start();
      status("Recording locally…");
      setTimeout(() => {
        if (mic.state === "recording") mic.stop();
      }, 4000);
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      status("Microphone unavailable. You can continue.");
    }
  };
}
