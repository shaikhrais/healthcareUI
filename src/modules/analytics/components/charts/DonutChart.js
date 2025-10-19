import React from 'react';
import PieChart from './PieChart';

/**
 * DonutChart Component
 * A donut chart is a pie chart with a hollow center
 *
 * Usage:
 * <DonutChart
 *   data={[
 *     { value: 30, label: 'Completed', color: '#4CAF50' },
 *     { value: 20, label: 'In Progress', color: '#2196F3' }
 *   ]}
 *   size={200}
 *   centerText="Total Tasks"
 * />
 */

const DonutChart = ({
  data = [],
  size = 200,
  innerRadiusRatio = 0.6, // 60% of radius
  centerText = 'Total',
  ...props
}) => {
  const radius = size / 2;
  const innerRadius = radius * innerRadiusRatio * 0.8;

  return (
    <PieChart
      data={data}
      size={size}
      innerRadius={innerRadius}
      {...props}
    />
  );
};

export default DonutChart;
