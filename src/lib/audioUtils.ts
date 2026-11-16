/**
 * Audio Conversion Utility for BaatSeBrief / LegalTalk
 * Converts browser-recorded WebM / Opus audio into 16kHz Mono 16-bit PCM WAV.
 * This ensures 100% compatibility with Gnani AI Prisma STT and prevents
 * "UNSUPPORTED_AUDIO_FORMAT" errors.
 */

export async function convertBlobToWav(blob: Blob, targetSampleRate = 16000): Promise<Blob> {
  // If already WAV and valid size, return as is
  if (blob.type.includes('wav')) {
    return blob;
  }

  try {
    const arrayBuffer = await blob.arrayBuffer();
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) {
      return blob; // Fallback to raw blob if AudioContext is unsupported
    }

    const audioContext = new AudioContextClass();
    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer.slice(0));

    // Convert to target sample rate mono
    const offlineContext = new OfflineAudioContext(1, Math.ceil(audioBuffer.duration * targetSampleRate), targetSampleRate);
    const source = offlineContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(offlineContext.destination);
    source.start(0);

    const renderedBuffer = await offlineContext.startRendering();
    const pcmData = renderedBuffer.getChannelData(0);

    // Encode to 16-bit Linear PCM WAV
    const wavBuffer = encodeWavPCM(pcmData, targetSampleRate);
    await audioContext.close();

    return new Blob([wavBuffer], { type: 'audio/wav' });
  } catch (err) {
    console.warn('Browser audio conversion to WAV failed, sending original blob:', err);
    return blob;
  }
}

function encodeWavPCM(samples: Float32Array, sampleRate: number): ArrayBuffer {
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = samples.length * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  // RIFF header
  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(view, 8, 'WAVE');

  // fmt subchunk
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);          // Subchunk1Size (16 for PCM)
  view.setUint16(20, 1, true);           // AudioFormat (1 = Linear PCM)
  view.setUint16(22, numChannels, true); // NumChannels = 1
  view.setUint32(24, sampleRate, true);  // SampleRate
  view.setUint32(28, byteRate, true);    // ByteRate
  view.setUint16(32, blockAlign, true);  // BlockAlign
  view.setUint16(34, bitsPerSample, true);// BitsPerSample = 16

  // data subchunk
  writeString(view, 36, 'data');
  view.setUint32(40, dataSize, true);

  // Write PCM audio samples clamped between -1.0 and 1.0
  let offset = 44;
  for (let i = 0; i < samples.length; i++, offset += 2) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }

  return buffer;
}

function writeString(view: DataView, offset: number, string: string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

/**
 * Prepend standard 44-byte RIFF WAV header to raw PCM byte buffer from Gnani TTS
 */
export function addWavHeaderToRawPcm(rawPcm: Buffer, sampleRate = 48000, numChannels = 1, bitsPerSample = 16): Buffer {
  // If already starts with RIFF, don't double-wrap
  if (rawPcm.length >= 4 && rawPcm.subarray(0, 4).toString('ascii') === 'RIFF') {
    return rawPcm;
  }

  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = rawPcm.length;
  const header = Buffer.alloc(44);

  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // Linear PCM
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, rawPcm]);
}
