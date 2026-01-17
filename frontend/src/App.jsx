import { useState } from 'react'
import SmartChart from './components/SmartChart';
import { BarChart3, Database, Terminal } from 'lucide-react'; // Icons
import DataCity from './components/DataCity';
import { Box } from 'lucide-react'; // Icon for 3D

function App() {
  const [question, setQuestion] = useState('')
  const [response, setResponse] = useState(null)
  const [loading, setLoading] = useState(false)
  const [role, setRole] = useState('hospital_admin')

  const askAgent = async () => {
    setLoading(true)
    setResponse(null)

    try {
      const res = await fetch('http://127.0.0.1:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: question, role: role }) // <--- SEND ROLE
      })
      const data = await res.json()

      // DEBUG: Log the result to your browser console (F12)
      console.log("Server Response:", data);

      if (data.error) {
        alert("❌ Backend Error: " + data.error); // Pop up the error
        return;
      }

      setResponse(data)
      setResponse(data)
    } catch (error) {
      console.error("Error:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white p-10 font-sans selection:bg-blue-500/30">
      <div className="max-w-5xl mx-auto space-y-8">

        {/* Header */}
        <div className="flex items-center gap-3 border-b border-gray-800 pb-6">
          <div className="p-3 bg-blue-600/20 rounded-lg">
            <Database className="w-8 h-8 text-blue-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
              🏥 Kernel Guarded AI Architecture
            </h1>
            <p className="text-gray-400 text-sm">Secure RLS and CLS • Local LLM • Real-time Analytics</p>
          </div>
        </div>

        {/* ROLE TOGGLE (Medical Demo) */}
        <div className="flex justify-end mb-4 gap-2">
          {/* Admin Button */}
          <button
            onClick={() => setRole('hospital_admin')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all border ${role === 'hospital_admin'
                ? 'bg-red-600 border-red-500 text-white shadow-lg shadow-red-900/50'
                : 'border-gray-700 text-gray-400 hover:bg-gray-800'
              }`}
          >
            🏥 Hospital Admin
          </button>

          {/* Dr. House Button */}
          <button
            onClick={() => setRole('dr_house')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all border ${role === 'dr_house'
                ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-900/50'
                : 'border-gray-700 text-gray-400 hover:bg-gray-800'
              }`}
          >
            👨‍⚕️ Dr. House
          </button>

          {/* Dr. Strange Button */}
          <button
            onClick={() => setRole('dr_strange')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all border ${role === 'dr_strange'
                ? 'bg-purple-600 border-purple-500 text-white shadow-lg shadow-purple-900/50'
                : 'border-gray-700 text-gray-400 hover:bg-gray-800'
              }`}
          >
            🧙‍♂️ Dr. Strange
          </button>
        </div>

        {/* Input Section */}
        <div className="relative group">
          <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-lg opacity-0 group-hover:opacity-100 transition duration-500"></div>
          <div className="relative flex gap-4">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask your database (e.g., 'Compare sales by region')"
              className="flex-1 p-5 rounded-xl bg-gray-900 border border-gray-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-lg placeholder-gray-600 shadow-xl transition-all"
              onKeyDown={(e) => e.key === 'Enter' && askAgent()}
            />
            <button
              onClick={askAgent}
              disabled={loading}
              className="bg-blue-600 px-8 rounded-xl font-bold hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-900/20"
            >
              {loading ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : 'Analyze'}
            </button>
          </div>
        </div>

        {/* Results Section */}
        {response && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">

            {/* 1. THE ANSWER CARD (Shows for BOTH SQL and Text) */}
            <div className="bg-gray-900/50 p-6 rounded-2xl border border-gray-800 backdrop-blur-sm">
              <h3 className="text-gray-400 font-bold text-sm mb-2 uppercase tracking-wider">
                {response.type === 'sql' ? '🤖 Agent Analysis' : '📄 Knowledge Base Answer'}
              </h3>
              <p className="text-gray-200 text-lg leading-relaxed">
                {response.answer}
              </p>
            </div>

            {/* 2. SQL & CHARTS (Only show if type is 'sql') */}
            {response.type === 'sql' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">


                {/* 3. THE HOLODECK (New 3D Section) */}
                <div className="col-span-1 lg:col-span-2 bg-gray-900/50 p-1 rounded-2xl border border-gray-800 backdrop-blur-sm">
                  <DataCity data={response.data} />
                </div>
                {/* Visualization */}
                <div className="lg:col-span-2 bg-gray-900/50 p-6 rounded-2xl border border-gray-800 backdrop-blur-sm">
                  <div className="flex items-center gap-2 mb-6">
                    <BarChart3 className="w-5 h-5 text-purple-400" />
                    <h3 className="text-gray-300 font-semibold text-sm uppercase">Visualization</h3>
                  </div>
                  <SmartChart data={response.data} question={question} />
                </div>

                {/* Raw Data Table */}
                <div className="lg:col-span-2 bg-gray-900/50 p-6 rounded-2xl border border-gray-800 backdrop-blur-sm flex flex-col">
                  <div className="flex items-center gap-2 mb-4">
                    <Database className="w-5 h-5 text-emerald-400" />
                    <h3 className="text-gray-300 font-semibold text-sm uppercase">Raw Data</h3>
                  </div>
                  <div className="overflow-auto flex-1 max-h-[600px] scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
                    {response.data && response.data.length > 0 ? (
                      <table className="w-full text-left text-sm">
                        <thead className="sticky top-0 bg-gray-900">
                          <tr className="text-gray-500 border-b border-gray-800">
                            {Object.keys(response.data[0]).map((key) => (
                              <th key={key} className="p-3 font-medium">{key}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800/50">
                          {response.data.map((row, i) => (
                            <tr key={i} className="hover:bg-blue-500/5 transition-colors">
                              {Object.values(row).map((val, j) => (
                                <td key={j} className="p-3 text-gray-300">{val}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : <p className="text-gray-500 italic">No data found.</p>}
                  </div>
                </div>

                {/* SQL Code */}
                <div className="lg:col-span-2 bg-black/40 p-6 rounded-2xl border border-gray-800">
                  <div className="flex items-center gap-2 mb-3">
                    <Terminal className="w-5 h-5 text-orange-400" />
                    <h3 className="text-gray-300 font-semibold text-sm uppercase">Generated SQL</h3>
                  </div>
                  <code className="block font-mono text-sm text-green-400 bg-gray-950/50 p-4 rounded-lg border border-gray-800/50">
                    {response.sql}
                  </code>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default App