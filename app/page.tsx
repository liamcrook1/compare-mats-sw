import Navbar from "@/components/Navbar";
export default function Home() {
  return (
    <main className="min-h-screen bg-gray-100">
  <Navbar />
  
      {/* Hero */}
      <section className="bg-green-700 text-white">
        <div className="max-w-6xl mx-auto px-6 py-24">

          <h1 className="text-6xl font-bold">
            Compare Mats SW
          </h1>

          <p className="text-xl mt-6 max-w-2xl">
            Compare building material prices across the South West in minutes.
            Upload your materials list and we'll help you find the best deal.
          </p>

          <div className="mt-10 flex gap-4">
            <button className="bg-white text-green-700 px-8 py-4 rounded-xl font-bold hover:bg-gray-200">
              Compare My Materials
            </button>

            <button className="border border-white px-8 py-4 rounded-xl hover:bg-white hover:text-green-700">
              Learn More
            </button>
          </div>

        </div>
      </section>

      {/* Features */}

      <section className="py-20">

        <div className="max-w-6xl mx-auto px-6">

          <h2 className="text-4xl font-bold text-center">
            Why Builders Choose Compare Mats SW
          </h2>

          <div className="grid md:grid-cols-3 gap-8 mt-12">

            <div className="bg-white rounded-xl shadow-lg p-8">
              <h3 className="text-2xl font-bold">
                📄 Upload Quotes
              </h3>

              <p className="mt-4 text-gray-600">
                Upload PDFs, photos or simply paste your material list.
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-8">
              <h3 className="text-2xl font-bold">
                💷 Compare Prices
              </h3>

              <p className="mt-4 text-gray-600">
                Compare prices from Bradfords, CRS, MKM, Travis Perkins and more.
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-8">
              <h3 className="text-2xl font-bold">
                🤖 AI Powered
              </h3>

              <p className="mt-4 text-gray-600">
                Let AI read your quote and find the best value supplier.
              </p>
            </div>

          </div>

        </div>

      </section>

    </main>
  );
}