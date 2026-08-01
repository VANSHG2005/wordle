import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

const gridColor = 'rgba(128,128,128,0.15)';

export function GuessDistributionChart({ distribution }) {
  const labels = Object.keys(distribution);
  const data = Object.values(distribution);

  return (
    <Bar
      data={{
        labels,
        datasets: [
          {
            label: 'Wins',
            data,
            backgroundColor: '#3AA655',
            borderRadius: 6,
          },
        ],
      }}
      options={{
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false } },
          y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: gridColor } },
        },
      }}
    />
  );
}

export function WinLossDoughnut({ won, lost }) {
  return (
    <Doughnut
      data={{
        labels: ['Won', 'Lost'],
        datasets: [
          {
            data: [won, lost],
            backgroundColor: ['#3AA655', '#8A8A8E'],
            borderWidth: 0,
          },
        ],
      }}
      options={{
        responsive: true,
        plugins: { legend: { position: 'bottom' } },
        cutout: '65%',
      }}
    />
  );
}
