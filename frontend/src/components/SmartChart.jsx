import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend
} from 'recharts';

const SmartChart = ({ data, question }) => {
  if (!data || data.length === 0) return null;

  // 🧠 1. AUTO-DETECT AXES
  const keys = Object.keys(data[0]);

  // Exclude ID columns from X-axis candidates if possible
  const candidateKeys = keys.filter(k => !k.toLowerCase().includes('id'));

  // Default: First string key for X, First number key for Y
  let xKey = candidateKeys.find(k => typeof data[0][k] === 'string') || keys[0];
  let yKey = keys.find(k => typeof data[0][k] === 'number' && !k.toLowerCase().includes('id'));

  // Fallback if no number found (e.g. just raw text data)
  if (!yKey) yKey = keys[1];

  // Smart Override: If query mentions specific columns, try to prioritize them
  // This is a simple heuristic. A better way would be the backend telling us which columns are relevant.
  if (data[0]['patient_name'] && (question?.toLowerCase().includes('patient') || question?.toLowerCase().includes('who'))) {
    xKey = 'patient_name';
  }

  // 🎨 2. CUSTOM COLORS
  const colors = ['#60a5fa', '#34d399', '#f87171', '#fbbf24', '#a78bfa', '#ec4899', '#8b5cf6'];

  // 🧠 3. DETERMINE CHART TYPE
  const q = question?.toLowerCase() || "";
  let ChartComponent = BarChart;
  let DataComponent = Bar;
  let chartType = "bar";

  if (q.includes('trend') || q.includes('over time') || q.includes('history')) {
    ChartComponent = LineChart;
    DataComponent = Line;
    chartType = "line";
  } else if (q.includes('distribution') || q.includes('share') || q.includes('percentage') || q.includes('proportion')) {
    ChartComponent = PieChart;
    DataComponent = Pie;
    chartType = "pie";
  }

  const renderChart = () => {
    switch (chartType) {
      case 'line':
        return (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey={xKey} stroke="#9ca3af" tick={{ fill: '#9ca3af' }} />
            <YAxis stroke="#9ca3af" tick={{ fill: '#9ca3af' }} />
            <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff' }} />
            <Legend />
            <Line type="monotone" dataKey={yKey} stroke="#60a5fa" strokeWidth={3} dot={{ fill: '#60a5fa' }} />
          </LineChart>
        );
      case 'pie':
        return (
          <PieChart>
            <Pie
              data={data}
              dataKey={yKey}
              nameKey={xKey}
              cx="50%"
              cy="50%"
              outerRadius={80}
              fill="#8884d8"
              label
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff' }} />
            <Legend />
          </PieChart>
        );
      default: // Bar Chart
        return (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey={xKey} stroke="#9ca3af" tick={{ fill: '#9ca3af' }} />
            <YAxis stroke="#9ca3af" tick={{ fill: '#9ca3af' }} />
            <Tooltip
              contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff' }}
              cursor={{ fill: '#374151', opacity: 0.4 }}
            />
            <Bar dataKey={yKey} radius={[4, 4, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
              ))}
            </Bar>
          </BarChart>
        );
    }
  };

  return (
    <div className="h-64 w-full mt-4">
      <ResponsiveContainer width="100%" height="100%">
        {renderChart()}
      </ResponsiveContainer>
      <p className="text-center text-xs text-gray-500 mt-2">
        Visualizing <strong>{yKey}</strong> by <strong>{xKey}</strong> ({chartType} chart)
      </p>
    </div>
  );
};

export default SmartChart;