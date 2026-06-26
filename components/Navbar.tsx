export default function Navbar() {
    return (
      <nav className="bg-gray-900 text-white shadow-lg">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
          <h1 className="text-2xl font-bold text-green-400">
            Compare Mats SW
          </h1>
  
          <div className="flex gap-6">
            <a href="#" className="hover:text-green-400">Home</a>
            <a href="#" className="hover:text-green-400">Pricing</a>
            <a href="#" className="hover:text-green-400">About</a>
            <a href="#" className="hover:text-green-400">Login</a>
          </div>
        </div>
      </nav>
    );
  }