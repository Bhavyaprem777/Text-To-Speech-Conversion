import TextToSpeech from './components/TextToSpeech';

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <header className="flex justify-between items-center px-8 py-4 border-b">
        <div className="text-2xl font-bold">IIElevenLabs</div>
        <nav className="hidden md:flex gap-6 text-sm font-medium text-gray-800">
          <a href="#" className="hover:text-black">Creative Platform</a>
          <a href="#" className="hover:text-black">Agents Platform</a>
          <a href="#" className="hover:text-black">Developers</a>
          <a href="#" className="hover:text-black">Resources</a>
          <a href="#" className="hover:text-black">Enterprise</a>
          <a href="#" className="hover:text-black">Pricing</a>
        </nav>
        <div className="flex items-center gap-3">
          <button className="text-sm font-medium text-gray-800 hover:text-black">Log in</button>
          <button className="bg-black text-white px-4 py-2 rounded-full text-sm font-semibold hover:bg-gray-900">Sign up</button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex flex-col items-center justify-center text-center px-6 py-20">
        <h1 className="text-4xl md:text-6xl font-bold max-w-4xl leading-tight">
          The most realistic voice AI platform
        </h1>
        <p className="mt-6 text-lg max-w-2xl text-gray-700">
          AI voice models and products powering millions of developers, creators,
          and enterprises. From low-latency conversational agents to the leading
          AI voice generator for voiceovers and audiobooks.
        </p>

        {/* Buttons */}
        <div className="mt-8 flex gap-4">
          <button className="bg-black text-white px-6 py-3 rounded-full font-semibold hover:bg-gray-900">
            SIGN UP
          </button>
          <button className="bg-gray-100 text-black px-6 py-3 rounded-full font-semibold hover:bg-gray-200">
            CONTACT SALES
          </button>
        </div>
      </main>

      {/* TextToSpeech Component */}
      <section className="w-full bg-white py-20">
        <TextToSpeech />
      </section>
    </div>
  );
}
