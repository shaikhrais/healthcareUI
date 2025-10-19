import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import Svg, { Polyline, Line, Circle, Text as SvgText } from 'react-native-svg';

/**
 * LineChart Component
 * Displays data as a line graph with points
 *
 * Usage:
 * <LineChart
 *   data={[
 *     { label: 'Week 1', value: 45 },
 *     { label: 'Week 2', value: 52 },
 *     { label: 'Week 3', value: 48 },
 *   ]}
 *   title="Velocity Trend"
 *   lineColor="#2196F3"
 * />
 */

const LineChart = ({
  data = [],
  width = 350,
  height = 250,
  title = '',
  showPoints = true,
  showGrid = true,
  lineColor = '#2196F3',
  lineWidth = 2,
  showValues = false,
  fillArea = false,
}) => {
  if (!data || data.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.emptyText}>No data available</Text>
      </View>
    );
  }

  const maxValue = Math.max(...data.map((item) => item.value));
  const minValue = Math.min(...data.map((item) => item.value));
  const padding = { top: 40, right: 20, bottom: 60, left: 50 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  // Calculate scale
  const valueRange = maxValue - minValue || 1;
  const yScale = chartHeight / valueRange;

  // Calculate points for the line
  const points = data.map((item, index) => {
    const x = padding.left + (index * chartWidth) / (data.length - 1 || 1);
    const y = padding.top + chartHeight - (item.value - minValue) * yScale;
    return { x, y, value: item.value, label: item.label };
  });

  // Create polyline path
  const linePoints = points.map((p) => `${p.x},${p.y}`).join(' ');

  // Grid lines
  const gridLines = [];
  const gridCount = 5;
  for (let i = 0; i <= gridCount; i++) {
    const y = padding.top + (chartHeight / gridCount) * i;
    const value = maxValue - (valueRange / gridCount) * i;
    gridLines.push({
      y,
      value: Math.round(value),
    });
  }

  return (
    <View style={styles.wrapper}>
      {title ? <Text style={styles.title}>{title}</Text> : null}

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <Svg
          width={Math.max(width, data.length * 60)}
          height={height}
        >
          {/* Grid lines */}
          {showGrid &&
            gridLines.map((line, index) => (
              <React.Fragment key={index}>
                <Line
                  x1={padding.left}
                  y1={line.y}
                  x2={width - padding.right}
                  y2={line.y}
                  stroke="#e0e0e0"
                  strokeWidth={1}
                  strokeDasharray="4,4"
                />
                <SvgText
                  x={padding.left - 10}
                  y={line.y + 5}
                  fontSize={12}
                  fill="#666"
                  textAnchor="end"
                >
                  {line.value}
                </SvgText>
              </React.Fragment>
            ))}

          {/* Line */}
          <Polyline
            points={linePoints}
            fill="none"
            stroke={lineColor}
            strokeWidth={lineWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Area fill (optional) */}
          {fillArea && (
            <Polyline
              points={`${padding.left},${padding.top + chartHeight} ${linePoints} ${
                points[points.length - 1].x
              },${padding.top + chartHeight}`}
              fill={lineColor}
              fillOpacity={0.1}
              stroke="none"
            />
          )}

          {/* Points */}
          {showPoints &&
            points.map((point, index) => (
              <React.Fragment key={index}>
                <Circle
                  cx={point.x}
                  cy={point.y}
                  r={4}
                  fill="#fff"
                  stroke={lineColor}
                  strokeWidth={2}
                />

                {/* Value labels */}
                {showValues && (
                  <SvgText
                    x={point.x}
                    y={point.y - 10}
                    fontSize={12}
                    fill="#333"
                    textAnchor="middle"
                    fontWeight="bold"
                  >
                    {point.value}
                  </SvgText>
                )}

                {/* X-axis labels */}
                <SvgText
                  x={point.x}
                  y={padding.top + chartHeight + 20}
                  fontSize={12}
                  fill="#666"
                  textAnchor="middle"
                >
                  {point.label}
                </SvgText>
              </React.Fragment>
            ))}

          {/* X-axis */}
          <Line
            x1={padding.left}
            y1={padding.top + chartHeight}
            x2={width - padding.right}
            y2={padding.top + chartHeight}
            stroke="#333"
            strokeWidth={2}
          />

          {/* Y-axis */}
          <Line
            x1={padding.left}
            y1={padding.top}
            x2={padding.left}
            y2={padding.top + chartHeight}
            stroke="#333"
            strokeWidth={2}
          />
        </Svg>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  container: {
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
  },
});

export default LineChart;
