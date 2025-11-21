import { useState, useEffect } from 'react';
import { Search, Calendar, Clock, Train, MapPin, ArrowRight, Info, Star, Filter } from 'lucide-react';

export default function RailFinder() {
  const [searchParams, setSearchParams] = useState({
    sourceCode: '',
    destinationCode: '',
  });
  
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  
  const [stations, setStations] = useState([
    { stationName: "New Delhi", stationCode: "NDLS" },
    { stationName: "Mumbai Central", stationCode: "CST" },
    { stationName: "Chennai Central", stationCode: "MAS" },
    { stationName: "Kolkata", stationCode: "KOAA" },
    { stationName: "Bangalore", stationCode: "SBC" },
    { stationName: "Hyderabad", stationCode: "HYD" },
    { stationName: "Ahmedabad", stationCode: "ADI" }
  ]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setSearchParams({
      ...searchParams,
      [name]: value
    });
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setHasSearched(true);
    
    try {
      // Make API call to your endpoint
      const url = `http://localhost:8080/search/by-code?sourceCode=${searchParams.sourceCode}&destinationCode=${searchParams.destinationCode}`;
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }
      
      const data = await response.json();
      setSearchResults(data);
    } catch (err) {
      setError(err.message);
      console.error("Error fetching data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFilters = () => {
    setShowFilters(!showFilters);
  };

  // Format duration between departure and arrival time
  const calculateDuration = (departureTime, arrivalTime) => {
    const [depHours, depMinutes] = departureTime.split(':').map(Number);
    const [arrHours, arrMinutes] = arrivalTime.split(':').map(Number);
    
    let hoursDiff = arrHours - depHours;
    let minutesDiff = arrMinutes - depMinutes;
    
    if (minutesDiff < 0) {
      hoursDiff--;
      minutesDiff += 60;
    }
    
    if (hoursDiff < 0) {
      hoursDiff += 24;
    }
    
    return `${hoursDiff}h ${minutesDiff}m`;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <header className="mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Train className="h-8 w-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-800">Indian Railways Finder</h1>
          </div>
          <div className="flex items-center space-x-4">
            <button className="text-blue-600 hover:text-blue-800">Help</button>
            <button className="text-blue-600 hover:text-blue-800">Login</button>
          </div>
        </div>
      </header>

      <main>
        {/* Search Form */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <form onSubmit={handleSearch}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="relative">
                <label htmlFor="sourceCode" className="block text-sm font-medium text-gray-700 mb-1">From (Station Code)</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <select
                    id="sourceCode"
                    name="sourceCode"
                    value={searchParams.sourceCode}
                    onChange={handleInputChange}
                    className="pl-10 w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select departure station</option>
                    {stations.map(station => (
                      <option key={station.stationCode} value={station.stationCode}>
                        {station.stationName} ({station.stationCode})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="relative">
                <label htmlFor="destinationCode" className="block text-sm font-medium text-gray-700 mb-1">To (Station Code)</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <select
                    id="destinationCode"
                    name="destinationCode"
                    value={searchParams.destinationCode}
                    onChange={handleInputChange}
                    className="pl-10 w-full p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select arrival station</option>
                    {stations.map(station => (
                      <option key={station.stationCode} value={station.stationCode}>
                        {station.stationName} ({station.stationCode})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <button 
                type="button" 
                className="flex items-center text-gray-600 hover:text-blue-600"
                onClick={toggleFilters}
              >
                <Filter className="h-5 w-5 mr-1" />
                More Filters
              </button>
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-md flex items-center transition-colors"
                disabled={!searchParams.sourceCode || !searchParams.destinationCode}
              >
                <Search className="h-5 w-5 mr-2" />
                Search Trains
              </button>
            </div>
            
            {showFilters && (
              <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Train Types</label>
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <input type="checkbox" id="express" className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
                      <label htmlFor="express" className="ml-2 text-sm text-gray-700">Express</label>
                    </div>
                    <div className="flex items-center">
                      <input type="checkbox" id="rajdhani" className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
                      <label htmlFor="rajdhani" className="ml-2 text-sm text-gray-700">Rajdhani</label>
                    </div>
                    <div className="flex items-center">
                      <input type="checkbox" id="shatabdi" className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
                      <label htmlFor="shatabdi" className="ml-2 text-sm text-gray-700">Shatabdi</label>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Departure Time</label>
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <input type="checkbox" id="morning" className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
                      <label htmlFor="morning" className="ml-2 text-sm text-gray-700">Morning (5:00 - 12:00)</label>
                    </div>
                    <div className="flex items-center">
                      <input type="checkbox" id="afternoon" className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
                      <label htmlFor="afternoon" className="ml-2 text-sm text-gray-700">Afternoon (12:00 - 17:00)</label>
                    </div>
                    <div className="flex items-center">
                      <input type="checkbox" id="evening" className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
                      <label htmlFor="evening" className="ml-2 text-sm text-gray-700">Evening (17:00 - 21:00)</label>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Classes</label>
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <input type="checkbox" id="sleeper" className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
                      <label htmlFor="sleeper" className="ml-2 text-sm text-gray-700">Sleeper (SL)</label>
                    </div>
                    <div className="flex items-center">
                      <input type="checkbox" id="ac3" className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
                      <label htmlFor="ac3" className="ml-2 text-sm text-gray-700">AC 3 Tier (3A)</label>
                    </div>
                    <div className="flex items-center">
                      <input type="checkbox" id="ac2" className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded" />
                      <label htmlFor="ac2" className="ml-2 text-sm text-gray-700">AC 2 Tier (2A)</label>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </form>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
            {error}. Please try again or check your connection to the API server.
          </div>
        )}

        {/* Results Section */}
        {isLoading ? (
          <div className="flex justify-center items-center p-12">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          searchResults.length > 0 && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">Search Results</h2>
                <div className="text-sm text-gray-600">
                  {searchResults.length} trains found
                </div>
              </div>
              
              <div className="space-y-4">
                {searchResults.map((result) => (
                  <div key={result.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <div className="flex items-center mb-2">
                          <div className="bg-blue-100 rounded-full p-1 mr-2">
                            <Train className="h-5 w-5 text-blue-600" />
                          </div>
                          <span className="font-medium text-gray-800">{result.train.trainName}</span>
                          <span className="ml-2 text-sm text-gray-500">• {result.train.trainNumber}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-lg font-bold">{result.departureTime}</div>
                            <div className="text-sm text-gray-600">{result.source.stationName}</div>
                            <div className="text-xs text-gray-500">{result.source.stationCode}</div>
                          </div>
                          <ArrowRight className="h-5 w-5 text-gray-400 mx-2" />
                          <div>
                            <div className="text-lg font-bold">{result.arrivalTime}</div>
                            <div className="text-sm text-gray-600">{result.destination.stationName}</div>
                            <div className="text-xs text-gray-500">{result.destination.stationCode}</div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex flex-col justify-center">
                        <div className="text-sm text-gray-600 mb-1">Duration</div>
                        <div className="font-semibold">{calculateDuration(result.departureTime, result.arrivalTime)}</div>
                      </div>
                      
                      <div className="flex flex-col md:items-end justify-center">
                        <button className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-md transition-colors">
                          Check Availability
                        </button>
                        <button className="mt-2 border border-blue-600 text-blue-600 hover:bg-blue-50 py-2 px-4 rounded-md transition-colors">
                          Train Schedule
                        </button>
                      </div>
                    </div>
                    
                    <div className="mt-4 pt-3 border-t border-gray-100 flex justify-between items-center">
                      <div className="flex space-x-4 text-sm">
                        <button className="text-blue-600 hover:text-blue-800 flex items-center">
                          <Info className="h-4 w-4 mr-1" />
                          Train Details
                        </button>
                        <button className="text-blue-600 hover:text-blue-800 flex items-center">
                          <Star className="h-4 w-4 mr-1" />
                          Save Journey
                        </button>
                      </div>
                      <div className="text-sm text-gray-500">
                        Today
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        )}
        
        {/* No Results Message - Only show if user has searched */}
        {!isLoading && hasSearched && searchResults.length === 0 && searchParams.sourceCode && searchParams.destinationCode && (
          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <div className="text-gray-500 mb-2">No trains found</div>
            <p className="text-sm text-gray-600">
              Try changing your search criteria
            </p>
          </div>
        )}
      </main>
    </div>
  );
}