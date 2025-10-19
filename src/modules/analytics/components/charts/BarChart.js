import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import Svg, { Rect, Line, Text as SvgText } from 'react-native-svg';

/**
 * BarChart Component
 * Displays data as vertical bars
 *
 * Usage:
 * <BarChart
 *   data={[
 *     { label: 'Sprint 1', value: 85, color: '#4CAF50' },
 *     { label: 'Sprint 2', value: 92, color: '#2196F3' },
 *   ]}
 *   title="Velocity Trend"
 * />
 */

const BarChart = ({
  data = [],
  width = 350,
  height = 250,
  title = '',
  showValues = true,
  showGrid = true,
  barColor = '#2196F3',
  labelRotation = 0,
}) => {
  if (!data || data.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.emptyText}>No data available</Text>
      </View>
    );
  }

  const maxValue = Math.max(...data.map((item) => item.value));
  const padding = { top: 40, right: 20, bottom: 60, left: 50 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const barWidth = chartWidth / data.length - 10;

  // Calculate scale
  const yScale = chartHeight / maxValue;

  // Grid lines
  const gridLines = [];
  const gridCount = 5;
  for (let i = 0; i <= gridCount; i++) {
    const y = padding.top + (chartHeight / gridCount) * i;
    const value = maxValue - (maxValue / gridCount) * i;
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

          {/* Bars */}
          {data.map((item, index) => {
            const barHeight = item.value * yScale;
            const x = padding.left + index * (chartWidth / data.length) + 5;
            const y = padding.top + chartHeight - barHeight;

            return (
              <React.Fragment key={index}>
                {/* Bar */}
                <Rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  fill={item.color || barColor}
                  rx={4}
                />

                {/* Value on top of bar */}
                {showValues && (
                  <SvgText
                    x={x + barWidth / 2}
                    y={y - 5}
                    fontSize={12}
                    fill="#333"
                    textAnchor="middle"
                    fontWeight="bold"
                  >
                    {item.value}
                  </SvgText>
                )}

                {/* Label */}
                <SvgText
                  x={x + barWidth / 2}
                  y={padding.top + chartHeight + 20}
                  fontSize={12}
                  fill="#666"
                  textAnchor="middle"
                  transform={
                    labelRotation !== 0
                      ? `rotate(${labelRotation}, ${x + barWidth / 2}, ${
                          padding.top + chartHeight + 20
                        })`
                      : undefined
                  }
                >
                  {item.label}
                </SvgText>
              </React.Fragment>
            );
          })}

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

export default BarChart;
