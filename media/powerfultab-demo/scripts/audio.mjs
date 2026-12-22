import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
// 原创的轻量合成背景音乐；不使用下载音源。
const rate = 24000,
  seconds = 52.2,
  length = Math.ceil(rate * seconds);
const chords = [
  [48, 55, 60, 64, 67],
  [43, 50, 55, 59, 62],
  [45, 52, 57, 60, 64],
  [41, 48, 53, 57, 60],
];
const notes = [];
for (let beat = 0; beat < seconds; beat++) {
  const chord = chords[Math.floor(beat / 6) % chords.length];
  notes.push({
    at: beat,
    midi: chord[2 + (beat % 3)] + 12,
    gain: 0.05,
    duration: 1.6,
  });
  if (beat % 3 === 0)
    notes.push({ at: beat, midi: chord[0], gain: 0.03, duration: 3.5 });
  if (beat % 6 === 0)
    for (const midi of chord.slice(1))
      notes.push({ at: beat, midi, gain: 0.02, duration: 5.7 });
}
const samples = new Float64Array(length);
for (const note of notes) {
  const freq = 440 * 2 ** ((note.midi - 69) / 12);
  for (let j = 0; j < rate * note.duration; j++) {
    const idx = Math.round(note.at * rate) + j;
    if (idx >= length) break;
    const t = j / rate,
      attack = Math.min(1, t / 0.045),
      release = Math.min(1, (note.duration - t) / 0.5);
    const envelope = attack * release * Math.exp(-t / (note.duration * 0.45));
    samples[idx] +=
      note.gain *
      envelope *
      (Math.sin(2 * Math.PI * freq * t) +
        0.17 * Math.sin(4 * Math.PI * freq * t));
  }
}
const wav = Buffer.alloc(44 + length * 2);
wav.write("RIFF");
wav.writeUInt32LE(wav.length - 8, 4);
wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(rate, 24);
wav.writeUInt32LE(rate * 2, 28);
wav.writeUInt16LE(2, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(length * 2, 40);
for (let i = 0; i < length; i++) {
  const fade = Math.min(1, i / rate, (length - i) / (rate * 2));
  wav.writeInt16LE(
    Math.round(Math.max(-1, Math.min(1, samples[i] * fade)) * 32767),
    44 + i * 2,
  );
}
await writeFile(
  fileURLToPath(new URL("../public/music.wav", import.meta.url)),
  wav,
);
