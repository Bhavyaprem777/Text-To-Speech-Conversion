'use client';
import React, { useState, useRef } from 'react';

// Function to convert PCM audio data to a WAV Blob
function pcmToWav(pcmData, sampleRate) {
  const wavData = new ArrayBuffer(44 + pcmData.byteLength);
  const view = new DataView(wavData);
  let pcmIndex = 0;

  // RIFF identifier
  writeString(view, pcmIndex, 'RIFF');
  pcmIndex += 4;
  // File length
  view.setUint32(pcmIndex, 36 + pcmData.byteLength, true);
  pcmIndex += 4;
  // RIFF type
  writeString(view, pcmIndex, 'WAVE');
  pcmIndex += 4;
  // format chunk identifier
  writeString(view, pcmIndex, 'fmt ');
  pcmIndex += 4;
  // format chunk length
  view.setUint32(pcmIndex, 16, true);
  pcmIndex += 4;
  // sample format (1 = PCM)
  view.setUint16(pcmIndex, 1, true);
  pcmIndex += 2;
  // channel count
  view.setUint16(pcmIndex, 1, true);
  pcmIndex += 2;
  // sample rate
  view.setUint32(pcmIndex, sampleRate, true);
  pcmIndex += 4;
  // byte rate (sample rate * block align)
  view.setUint32(pcmIndex, sampleRate * 2, true);
  pcmIndex += 4;
  // block align (channels * bytes per sample)
  view.setUint16(pcmIndex, 2, true);
  pcmIndex += 2;
  // bits per sample
  view.setUint16(pcmIndex, 16, true);
  pcmIndex += 2;
  // data chunk identifier
  writeString(view, pcmIndex, 'data');
  pcmIndex += 4;
  // data chunk length
  view.setUint32(pcmIndex, pcmData.byteLength, true);
  pcmIndex += 4;

  // Write PCM data
  new Int16Array(wavData, 44).set(new Int16Array(pcmData));

  return new Blob([view], { type: 'audio/wav' });
}

function writeString(view, offset, string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

// Function to convert base64 to ArrayBuffer
function base64ToArrayBuffer(base64) {
  const binaryString = window.atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
}

export default function TextToSpeech ()  {
  const [textInput, setTextInput] = useState('In the ancient land of Eldoria, where skies shimmered and forests, whispered secrets to the wind, lived a dragon named Zephyros. [sarcastically] Not the "burn it all down" kind... [giggles] but he was gentle, wise, with eyes like old stars. [whispers] Even the birds fell silent when he passed.');
  const [audioUrl, setAudioUrl] = useState('/audios/english.mp3');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedLang, setSelectedLang] = useState('English'); // currently selected language
  const audioRef = useRef(null); // reference to the audio element
  const [isPlaying, setIsPlaying] = useState(false);

  // List of languages with flag and audio URL
  const languages = [
    { name: 'English', flag: '🇺🇸', url: '/audios/english.mp3' },
    { name: 'Hindi', flag: '🇮🇳', url: '/audios/hindi.mp3' },
    { name: 'Chinese', flag: '🇨🇳', url: '/audios/chinese.mp3' },
    { name: 'Japanese', flag: '🇯🇵', url: '/audios/japanese.mp3' },
    { name: 'Korean', flag: '🇰🇷', url: '/audios/korean.mp3' },
  ];

  // Handler for when user selects a new language
// Language → Text map
const languageTexts = {
  English: "In the ancient land of Eldoria, where the skies sparkled and the forests whispered secrets to the wind, lived a dragon named Zephyros. [sarcastically] Not the ‘burn it all down’ kind... [giggles] But gentle, wise, with eyes that glimmered like ancient stars. [whispers] Birds grew silent when he passed.",
  Korean: "고대의 땅 엘도리아에서, 하늘은 반짝이고 숲은 바람에게 비밀을 속삭이던 곳에 제피로스라는 용이 살고 있었습니다. [sarcastically] ‘모두 불태워 버리는’ 그런 종류는 아니었죠... [giggles] 하지만 그는 부드럽고 현명했으며, 눈은 오래된 별처럼 빛났습니다. [whispers] 그가 지나갈 때면 새들도 조용해졌습니다.",
  Chinese: "在古老的埃尔多利亚大地上，天空闪烁着光芒，森林向风儿低语着秘密，住着一条名叫Zephyros的龙。[sarcastically] 不是那种“烧光一切”的龙……[giggles] 但他温柔、智慧，眼睛像古老的星辰。[whispers] 连鸟儿经过时也会沉默。",
  Hindi: "प्राचीन भूमि एल्डोरिया में, जहाँ आकाश चमकते थे और जंगल हवा को राज़ फुसफुसाते थे, वहाँ ज़ेफिरोस नाम का एक ड्रैगन रहता था। [sarcastically] वह “सब कुछ जला दो” वाला नहीं था... [giggles] बल्कि वह कोमल, बुद्धिमान था, जिसकी आँखें पुराने सितारों जैसी थीं। [whispers] जब वह गुजरता था तो पक्षी भी चुप हो जाते थे।",
  Japanese: "古代のエルドリアの地、空が輝き、森が風に秘密をささやく場所に、ゼフィロスという名のドラゴンが住んでいました。[sarcastically] 「全部燃やし尽くす」タイプではなくて…[giggles] 彼は優しく、賢く、目はまるで古い星のようでした。[whispers] 彼が通ると鳥たちも静かになりました。"
};

// Handle dropdown change
// Handle dropdown change
const handleLanguageChange = (e) => {
  const lang = e.target.value;
  setSelectedLang(lang);
  setTextInput(languageTexts[lang]); // update text area
  const selected = languages.find(l => l.name === lang);
  if (selected) {
    setAudioUrl(selected.url); // ✅ update audio file based on language
  }
};

  const handleGenerate = async() => {
    setIsLoading(true);
    setError(null);
    setAudioUrl(null);
    console.log('Generating speech...');

    const payload = {
      contents: [{
        parts: [{ text: textInput }]
      }],
      generationConfig: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: "Kore" }
          }
        }
      },
      model: "gemini-2.5-flash-preview-tts"
    };

    const apiKey = ""; 
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${apiKey}`;

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`API call failed: ${response.statusText}`);
      }

      const result = await response.json();
      const part = result?.candidates?.[0]?.content?.parts?.[0];
      const audioData = part?.inlineData?.data;
      const mimeType = part?.inlineData?.mimeType;

      if (audioData && mimeType && mimeType.startsWith("audio/")) {
        const sampleRate = parseInt(mimeType.match(/rate=(\d+)/)[1], 10);
        const pcmData = base64ToArrayBuffer(audioData);
        const wavBlob = pcmToWav(pcmData, sampleRate);
        const url = URL.createObjectURL(wavBlob);
        setAudioUrl(url);
      } else {
        throw new Error("Invalid audio response from API.");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to generate speech. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };
const handlePlay = () => {
  if (audioRef.current) {
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  }
};

const handleDownload = () => {
  if (audioUrl) {
    const link = document.createElement("a");
    link.href = audioUrl;
    link.download = "speech.mp3";
    link.click();
  }
};

  return (
    <div
  className="min-h-screen text-gray-900 font-sans flex flex-col items-center p-4 bg-cover bg-center"
  style={{
    backgroundImage: "url('https://i.pinimg.com/originals/ab/a0/b1/aba0b15cac7e0c224415d533ca8be73e.jpg')"
  }}
>

      <div className="w-full max-w-7xl flex flex-col items-center py-10">
        {/* Top navigation row */}
        <div className="flex justify-center items-center space-x-2 sm:space-x-4 mb-8 flex-wrap">
          <button className="flex items-center space-x-2 py-2 px-4 rounded-full bg-gray-200 text-gray-900 font-semibold shadow-sm">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM6 11a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zM8 15a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
            </svg>
            <span className="text-sm">TEXT TO SPEECH</span>
          </button>
          <button className="flex items-center space-x-2 py-2 px-4 rounded-full bg-transparent text-gray-500 font-semibold hover:bg-gray-100 transition">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path d="M12 14l9-5-9-5V7a2 2 0 01-2 2H5a2 2 0 00-2 2v1l1 1h4V11a1 1 0 011-1z" />
            </svg>
            <span className="text-sm">AGENTS</span>
          </button>
          <button className="flex items-center space-x-2 py-2 px-4 rounded-full bg-transparent text-gray-500 font-semibold hover:bg-gray-100 transition">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
            </svg>
            <span className="text-sm">MUSIC</span>
          </button>
          <button className="flex items-center space-x-2 py-2 px-4 rounded-full bg-transparent text-gray-500 font-semibold hover:bg-gray-100 transition">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM6 10a4 4 0 118 0 4 4 0 01-8 0z" />
            </svg>
            <span className="text-sm">SPEECH TO TEXT</span>
          </button>
          <button className="flex items-center space-x-2 py-2 px-4 rounded-full bg-transparent text-gray-500 font-semibold hover:bg-gray-100 transition">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM6 10a4 4 0 118 0 4 4 0 01-8 0z" clipRule="evenodd" />
            </svg>
            <span className="text-sm">DUBBING</span>
          </button>
          <button className="flex items-center space-x-2 py-2 px-4 rounded-full bg-transparent text-gray-500 font-semibold hover:bg-gray-100 transition">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM6 10a4 4 0 118 0 4 4 0 01-8 0z" />
            </svg>
            <span className="text-sm">VOICE CLONING</span>
          </button>
          <button className="flex items-center space-x-2 py-2 px-4 rounded-full bg-transparent text-gray-500 font-semibold hover:bg-gray-100 transition">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM6 10a4 4 0 118 0 4 4 0 01-8 0z" />
            </svg>
            <span className="text-sm">ELEVENREADER</span>
          </button>
        </div>
        
        {/* Main white box container, styled to mimic the ElevenLabs UI */}
        <div className="w-full max-w-5xl bg-white rounded-3xl p-4 sm:p-6 md:p-8 shadow-2xl border border-gray-200">
          {/* Main text input area */}
          <div className="relative">
            <textarea
              className="w-full h-40 bg-gray-100 text-gray-900 p-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none"
              placeholder="Enter or paste your text here..."
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
            />
          </div>

          {/* Prompt style buttons */}
          <div className="flex flex-wrap gap-2 sm:gap-4 my-6">
            <button className="flex items-center space-x-2 py-2 px-4 rounded-full bg-white border border-gray-300 text-gray-900 text-sm font-semibold hover:bg-gray-100 transition shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-purple-600" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
              </svg>
              <span>Samara</span>
            </button>
            <button className="flex items-center space-x-2 py-2 px-4 rounded-full bg-white border border-gray-300 text-gray-900 text-sm font-semibold hover:bg-gray-100 transition shadow-sm">
              <span>Narrate a story</span>
            </button>
            <button className="flex items-center space-x-2 py-2 px-4 rounded-full bg-white border border-gray-300 text-gray-900 text-sm font-semibold hover:bg-gray-100 transition shadow-sm">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-red-600" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                <path d="M11 11a3 3 0 10-2 0v2h2v-2z" />
              </svg>
              <span>2 speakers</span>
            </button>
            <button className="flex items-center space-x-2 py-2 px-4 rounded-full bg-white border border-gray-300 text-gray-900 text-sm font-semibold hover:bg-gray-100 transition shadow-sm">
              <span>Create a dialogue</span>
            </button>
            <button className="flex items-center space-x-2 py-2 px-4 rounded-full bg-white border border-gray-300 text-gray-900 text-sm font-semibold hover:bg-gray-100 transition shadow-sm">
              <span>Announcer</span>
            </button>
            <button className="flex items-center space-x-2 py-2 px-4 rounded-full bg-white border border-gray-300 text-gray-900 text-sm font-semibold hover:bg-gray-100 transition shadow-sm">
              <span>Voiceover a game</span>
            </button>
            <button className="flex items-center space-x-2 py-2 px-4 rounded-full bg-white border border-gray-300 text-gray-900 text-sm font-semibold hover:bg-gray-100 transition shadow-sm">
              <span>Sergeant</span>
            </button>
            <button className="flex items-center space-x-2 py-2 px-4 rounded-full bg-white border border-gray-300 text-gray-900 text-sm font-semibold hover:bg-gray-100 transition shadow-sm">
              <span>Play a drill sergeant</span>
            </button>
            <button className="flex items-center space-x-2 py-2 px-4 rounded-full bg-white border border-gray-300 text-gray-900 text-sm font-semibold hover:bg-gray-100 transition shadow-sm">
              <span>Spuds</span>
            </button>
            <button className="flex items-center space-x-2 py-2 px-4 rounded-full bg-white border border-gray-300 text-gray-900 text-sm font-semibold hover:bg-gray-100 transition shadow-sm">
              <span>Recount an old story</span>
            </button>
            <button className="flex items-center space-x-2 py-2 px-4 rounded-full bg-white border border-gray-300 text-gray-900 text-sm font-semibold hover:bg-gray-100 transition shadow-sm">
              <span>Jessica</span>
            </button>
            <button className="flex items-center space-x-2 py-2 px-4 rounded-full bg-white border border-gray-300 text-gray-900 text-sm font-semibold hover:bg-gray-100 transition shadow-sm">
              <span>Provide customer support</span>
            </button>
          </div>
         {/* Language selector and action buttons */}
<div className="relative p-6 rounded-2xl shadow-lg overflow-hidden group">
<div className="flex justify-between items-center mt-6 flex-wrap gap-4">
  {/* Language selector with flags */}
  <div className="relative inline-block text-left">
    <span className="text-sm font-semibold mr-2">Language:</span>
    <select
      value={selectedLang}
      onChange={handleLanguageChange}
      className="appearance-none bg-purple-100 text-gray-900 rounded-full py-2 px-4 pr-8 cursor-pointer shadow-sm hover:bg-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-400"
    >
      {languages.map((lang) => (
        <option
          key={lang.name}
          value={lang.name}
          className="bg-white text-gray-900"
        >
          {lang.flag} {lang.name}
        </option>
      ))}
    </select>
    {/* Dropdown arrow */}
    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
      <svg
        className="h-4 w-4 text-gray-600"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M19 9l-7 7-7-7"
        />
      </svg>
    </div>
    </div>

  {/* Play and Download buttons */}
  <div className="flex items-center space-x-2">
  {/* Wave background */}
  <div className="absolute inset-0 animate-wave bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600 opacity-20 group-hover:opacity-30"></div>
    <button
      onClick={handlePlay}
      className="py-3 px-8 rounded-full text-white font-semibold shadow-lg bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600"
    >
      {isPlaying ? "PAUSE" : "PLAY"}
    </button>

    <button
      onClick={handleDownload}
      className="bg-gray-200 py-3 px-3 rounded-full text-gray-900 hover:bg-gray-300 transition shadow-sm"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-6 w-6"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M12 20.9l-1.4-1.4-4.6-4.6v-6.9h2v6.9l3.4 3.4 3.4-3.4v-6.9h2v6.9l-4.6 4.6-1.4 1.4z" />
        <path d="M20 12h-2v-4h-2V6h4v6z" />
      </svg>
    </button>
  </div>
</div>
</div>
{/* Error message */}
{error && <div className="text-red-500 mt-4">{error}</div>}

{/* Audio playback */}
{audioUrl && (
  <div className="mt-6 w-full flex justify-center">
    <audio
      ref={audioRef}
      controls
      src={audioUrl}
      autoPlay
      onPlay={() => setIsPlaying(true)}
      onPause={() => setIsPlaying(false)}
      className="w-full rounded-xl shadow-md"
      style={{
        backgroundColor: "#E0F7FA", // light cyan background
        color: "#00796B", // for browsers that respect color on controls
      }}
    />
  </div>
)}
          {/* Powered by text */}
          <div className="text-center mt-6 text-gray-500 text-xs">
            Powered by Eleven v3 (alpha)
          </div>
        </div>

        {/* Footer section */}
        <div className="text-center mt-12 mb-20">
          <p className="text-gray-500 font-bold mb-4">EXPERIENCE THE FULL AUDIO AI PLATFORM</p>
          <button className="bg-gray-900 text-white font-bold py-3 px-8 rounded-full shadow-lg hover:bg-black transition">
            SIGN UP
          </button>
        </div>

      </div>

      {/* Floating voice chat button */}
      <button className="fixed bottom-8 right-8 flex items-center bg-gray-900 text-white rounded-full py-3 px-6 shadow-xl hover:bg-black transition animate-pulse">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2a10 10 0 1010 10A10.011 10.011 0 0012 2zm3.32 8.52a.75.75 0 01-.15.93l-.4.32a.75.75 0 01-.97-.04l-2-2a.75.75 0 010-1.06l2-2a.75.75 0 011.06 0l2 2a.75.75 0 010 1.06zm-6.64 0a.75.75 0 00-.15.93l-.4.32a.75.75 0 00-.97-.04l-2-2a.75.75 0 000-1.06l2-2a.75.75 0 001.06 0l2 2a.75.75 0 000 1.06z"/>
        </svg>
        <span>VOICE CHAT</span>
      </button>

      {/* Global styles for the radial gradient */}
      <style>{`
        /* Removed radial gradient for a clean white background */
      `}</style>
    </div>
  );
};


