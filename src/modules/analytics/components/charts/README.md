# Chart Components

Comprehensive chart visualization library for the ExpoJane Sprint Management system, built with React Native and `react-native-svg`.

## Available Components

### 1. PieChart
Displays data as a circular pie chart with slices representing proportions.

**Usage:**
```javascript
import { PieChart } from './components/charts';

<PieChart
  data={[
    { value: 30, label: 'Completed', color: '#4CAF50' },
    { value: 20, label: 'In Progress', color: '#2196F3' },
    { value: 10, label: 'Blocked', color: '#F44336' }
  ]}
  size={200}
  title="Task Distribution"
  showLabels={true}
  showPercentages={true}
/>
```

**Props:**
- `data` (Array): Array of objects with `value`, `label`, and `color` properties
- `size` (Number): Diameter of the chart (default: 200)
- `title` (String): Chart title
- `showLabels` (Boolean): Show legend (default: true)
- `showPercentages` (Boolean): Display percentages in legend (default: true)
- `innerRadius` (Number): Inner radius for donut effect (default: 0)

---

### 2. DonutChart
A pie chart with a hollow center, displaying a total value in the middle.

**Usage:**
```javascript
import { DonutChart } from './components/charts';

<DonutChart
  data={[
    { value: 30, label: 'Completed', color: '#4CAF50' },
    { value: 20, label: 'In Progress', color: '#2196F3' }
  ]}
  size={200}
  title="Sprint Progress"
  innerRadiusRatio={0.6}
/>
```

**Props:**
- `data` (Array): Array of data objects
- `size` (Number): Diameter of the chart (default: 200)
- `title` (String): Chart title
- `innerRadiusRatio` (Number): Ratio of inner radius to outer (default: 0.6)
- All PieChart props are also supported

---

### 3. BarChart
Vertical bar chart for comparing values across categories.

**Usage:**
```javascript
import { BarChart } from './components/charts';

<BarChart
  data={[
    { label: 'Sprint 1', value: 85, color: '#4CAF50' },
    { label: 'Sprint 2', value: 92, color: '#2196F3' },
    { label: 'Sprint 3', value: 78, color: '#FF9800' }
  ]}
  title="Velocity by Sprint"
  width={350}
  height={250}
  showValues={true}
  showGrid={true}
/>
```

**Props:**
- `data` (Array): Array of objects with `label`, `value`, and optional `color`
- `width` (Number): Chart width (default: 350)
- `height` (Number): Chart height (default: 250)
- `title` (String): Chart title
- `showValues` (Boolean): Show values on top of bars (default: true)
- `showGrid` (Boolean): Show horizontal grid lines (default: true)
- `barColor` (String): Default bar color if not specified per item (default: '#2196F3')
- `labelRotation` (Number): Rotation angle for x-axis labels (default: 0)

---

### 4. LineChart
Line graph with points, ideal for showing trends over time.

**Usage:**
```javascript
import { LineChart } from './components/charts';

<LineChart
  data={[
    { label: 'Week 1', value: 45 },
    { label: 'Week 2', value: 52 },
    { label: 'Week 3', value: 48 },
    { label: 'Week 4', value: 61 }
  ]}
  title="Weekly Velocity Trend"
  width={350}
  height={250}
  lineColor="#2196F3"
  showPoints={true}
  showValues={true}
  fillArea={true}
/>
```

**Props:**
- `data` (Array): Array of objects with `label` and `value`
- `width` (Number): Chart width (default: 350)
- `height` (Number): Chart height (default: 250)
- `title` (String): Chart title
- `showPoints` (Boolean): Show data points (default: true)
- `showGrid` (Boolean): Show horizontal grid lines (default: true)
- `lineColor` (String): Color of the line (default: '#2196F3')
- `lineWidth` (Number): Width of the line (default: 2)
- `showValues` (Boolean): Show values above points (default: false)
- `fillArea` (Boolean): Fill area under the line (default: false)

---

### 5. ProgressChart
Circular progress gauge showing completion percentage.

**Usage:**
```javascript
import { ProgressChart } from './components/charts';

<ProgressChart
  progress={0.75}
  size={150}
  title="Sprint Progress"
  subtitle="3 of 4 weeks complete"
  color="#4CAF50"
  strokeWidth={12}
  showPercentage={true}
/>
```

**Props:**
- `progress` (Number): Progress value from 0 to 1 (default: 0)
- `size` (Number): Diameter of the chart (default: 150)
- `strokeWidth` (Number): Width of the progress ring (default: 12)
- `color` (String): Color of the progress ring (default: '#4CAF50')
- `backgroundColor` (String): Color of the background ring (default: '#e0e0e0')
- `title` (String): Chart title
- `subtitle` (String): Text shown below percentage
- `showPercentage` (Boolean): Display percentage in center (default: true)

---

## Sprint Metrics Dashboard

Pre-built dashboard component that combines all charts to display comprehensive sprint analytics.

**Usage:**
```javascript
import SprintMetricsDashboard from './components/SprintMetricsDashboard';

<SprintMetricsDashboard sprintId="SPRINT-001" />
```

**Features:**
- Overall sprint progress gauge
- Task status distribution (donut chart)
- Weekly velocity trend (line chart)
- Team member contributions (bar chart)
- Task status overview (pie chart)
- Sprint statistics cards

---

## API Endpoints

### Get Sprint Metrics
```
GET /api/sprint-metrics/:sprintId
```

Returns chart-ready data for a specific sprint:
```json
{
  "sprint": {
    "sprintId": "SPRINT-001",
    "name": "Foundation Sprint",
    "progress": 0.65,
    "storyPoints": { "completed": 52, "total": 80 }
  },
  "taskStatus": [
    { "label": "Completed", "value": 13, "color": "#4CAF50" },
    { "label": "In Progress", "value": 8, "color": "#2196F3" }
  ],
  "teamMembers": [
    { "label": "Alice", "value": 25, "color": "#FF6B6B" }
  ]
}
```

### Get Velocity Trend
```
GET /api/sprint-metrics/velocity/all
```

Returns velocity data across all sprints for line charts.

### Get Burndown Data
```
GET /api/sprint-metrics/burndown/:sprintId
```

Returns burndown chart data showing ideal vs actual progress.

### Get Project Summary
```
GET /api/sprint-metrics/summary/all
```

Returns overall project metrics across all sprints.

---

## Installation

The chart components use `react-native-svg` which should already be installed in the project:

```bash
npm install react-native-svg
# or
expo install react-native-svg
```

---

## Import All Components

```javascript
import {
  PieChart,
  DonutChart,
  BarChart,
  LineChart,
  ProgressChart
} from './components/charts';
```

---

## Color Schemes

**Status Colors:**
- Completed: `#4CAF50` (Green)
- In Progress: `#2196F3` (Blue)
- Blocked: `#F44336` (Red)
- Not Started: `#9E9E9E` (Grey)
- Warning: `#FF9800` (Orange)

**Team Colors:**
Pre-defined colors for team member visualizations are automatically assigned in the API.

---

## Customization

All chart components accept custom styling through their props. For advanced customization, you can modify the StyleSheet in each component file.

**Example: Custom Bar Colors**
```javascript
<BarChart
  data={[
    { label: 'High Priority', value: 12, color: '#F44336' },
    { label: 'Medium Priority', value: 8, color: '#FF9800' },
    { label: 'Low Priority', value: 5, color: '#4CAF50' }
  ]}
/>
```

---

## Performance Notes

- All charts use native SVG rendering for optimal performance
- Horizontal scrolling enabled for charts with many data points
- Automatic scaling based on data ranges
- Efficient re-rendering with React best practices

---

## File Structure

```
src/components/charts/
├── index.js              # Export all chart components
├── PieChart.js           # Pie chart implementation
├── DonutChart.js         # Donut chart (wrapper around PieChart)
├── BarChart.js           # Bar chart implementation
├── LineChart.js          # Line chart implementation
├── ProgressChart.js      # Progress gauge implementation
└── README.md             # This file

src/components/
└── SprintMetricsDashboard.js  # Pre-built metrics dashboard

backend/routes/
└── sprint-metrics.js     # API endpoints for chart data
```

---

## Examples

### Sprint Dashboard Example
See [SprintMetricsDashboard.js](../SprintMetricsDashboard.js) for a complete example of integrating all chart components.

### Task Status Visualization
```javascript
const taskStatusData = [
  { label: 'Completed', value: 13, color: '#4CAF50' },
  { label: 'In Progress', value: 8, color: '#2196F3' },
  { label: 'Blocked', value: 2, color: '#F44336' },
  { label: 'Not Started', value: 7, color: '#9E9E9E' },
];

<DonutChart
  data={taskStatusData}
  size={220}
  title="Task Status"
  showLabels={true}
/>
```

### Velocity Trend
```javascript
const velocityData = [
  { label: 'Sprint 1', value: 45 },
  { label: 'Sprint 2', value: 52 },
  { label: 'Sprint 3', value: 48 },
  { label: 'Sprint 4', value: 61 },
];

<LineChart
  data={velocityData}
  title="Sprint Velocity"
  lineColor="#2196F3"
  fillArea={true}
/>
```

---

## Support

For issues or questions about the chart components, refer to the project documentation or contact the development team.
