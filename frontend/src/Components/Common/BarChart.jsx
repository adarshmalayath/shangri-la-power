import {
  Chart as ChartJS, BarElement, CategoryScale, LinearScale, Legend, Tooltip,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(BarElement, CategoryScale, LinearScale, Legend, Tooltip);

export default function BarChart({ labels, datasets, stacked = false, unit = 'kWh' }) {
  const data = {
    labels,
    datasets: datasets.map((d) => ({
      label: d.label,
      data: d.data,
      backgroundColor: d.color,
      maxBarThickness: stacked ? 56 : 40,
      borderRadius: stacked ? 0 : 4,
    })),
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { boxWidth: 10, boxHeight: 10, color: '#667085', font: { size: 12 }, padding: 16 },
      },
      tooltip: {
        callbacks: { label: (ctx) => `${ctx.dataset.label}: ${Number(ctx.parsed.y).toLocaleString('en-GB')} ${unit}` },
      },
    },
    scales: {
      x: { stacked, grid: { display: false }, ticks: { color: '#101828', font: { size: 13 } }, border: { color: '#e4e7ec' } },
      y: { stacked, beginAtZero: true, grid: { color: '#f2f4f7' }, ticks: { color: '#667085', font: { size: 11 } }, border: { display: false } },
    },
  };

  return (
    <div className="chart">
      <Bar data={data} options={options} />
    </div>
  );
}
