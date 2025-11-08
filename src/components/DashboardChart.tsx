import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { MacroTotals } from '../domain/types'
import { roundDisplay } from '../domain/calc'

export interface DashboardPoint extends MacroTotals {
  date: string
}

interface DashboardChartProps {
  data: DashboardPoint[]
  showKcalLine?: boolean
}

export const DashboardChart = ({
  data,
  showKcalLine = true,
}: DashboardChartProps) => {
  return (
    <div className="h-80 rounded-md border border-slate-200 bg-white p-4 shadow-sm">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip
            formatter={(value: number, name: string) => {
              if (name === 'kcal') {
                return [roundDisplay(value), 'kcal']
              }
              return [roundDisplay(value), `${name} (g)`]
            }}
          />
          <Legend />
          <Bar
            dataKey="protein_g"
            stackId="macros"
            fill="#2563eb"
            name="Protein"
          />
          <Bar
            dataKey="carbs_g"
            stackId="macros"
            fill="#f97316"
            name="Carbs"
          />
          <Bar
            dataKey="fats_g"
            stackId="macros"
            fill="#14b8a6"
            name="Fats"
          />
          {showKcalLine && (
            <Line
              type="monotone"
              dataKey="kcal"
              stroke="#0f172a"
              strokeWidth={2}
              dot={false}
              name="kcal"
            />
          )}
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
