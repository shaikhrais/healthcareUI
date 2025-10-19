import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { G, Circle, Path } from 'react-native-svg';

/**
 * PieChart Component
 * A customizable pie chart component for visualizing data proportions
 *
 * Usage:
 * <PieChart
 *   data={[
 *     { value: 30, label: 'Completed', color: '#4CAF50' },
 *     { value: 20, label: 'In Progress', color: '#2196F3' },
 *     { value: 10, label: 'Blocked', color: '#F44336' }
 *   ]}
 *   size={200}
 *   showLabels={true}
 * />
 */

const PieChart = ({
  data = [],
  size = 200,
  showLabels = true,
  showPercentages = true,
  innerRadius = 0, // 0 for pie, > 0 for donut
  title = '',
}) => {
  if (!data || data.length === 0) {
    return (
      <View style={[styles.container, { width: size, height: size }]}>
        <Text style={styles.emptyText}>No data available</Text>
      </View>
    );
  }

  const total = data.reduce((sum, item) => sum + item.value, 0);

  if (total === 0) {
    return (
      <View style={[styles.container, { width: size, height: size }]}>
        <Text style={styles.emptyText}>No data to display</Text>
      </View>
    );
  }

  const radius = size / 2;
  const center = radius;

  // Calculate pie slices
  let currentAngle = -90; // Start from top
  const slices = data.map((item) => {
    const percentage = (item.value / total) * 100;
    const angle = (item.value / total) * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;

    const slice = {
      ...item,
      percentage,
      startAngle,
      endAngle,
      path: createPieSlicePath(
        center,
        center,
        radius * 0.8,
        startAngle,
        endAngle,
        innerRadius
      ),
    };

    currentAngle = endAngle;
    return slice;
  });

  return (
    <View style={styles.wrapper}>
      {title ? <Text style={styles.title}>{title}</Text> : null}

      <View style={styles.container}>
        <Svg width={size} height={size}>
          <G>
            {slices.map((slice, index) => (
              <Path
                key={index}
                d={slice.path}
                fill={slice.color}
                stroke="#fff"
                strokeWidth={2}
              />
            ))}
          </G>

          {/* Center label for donut chart */}
          {innerRadius > 0 && (
            <G>
              <Circle
                cx={center}
                cy={center}
                r={innerRadius}
                fill="#fff"
              />
            </G>
          )}
        </Svg>

        {/* Center text for donut */}
        {innerRadius > 0 && (
          <View style={[styles.centerLabel, { width: size, height: size }]}>
            <Text style={styles.centerValue}>{total}</Text>
            <Text style={styles.centerText}>Total</Text>
          </View>
        )}
      </View>

      {/* Legend */}
      {showLabels && (
        <View style={styles.legend}>
          {slices.map((slice, index) => (
            <View key={index} style={styles.legendItem}>
              <View
                style={[
                  styles.legendColor,
                  { backgroundColor: slice.color },
                ]}
              />
              <Text style={styles.legendLabel}>
                {slice.label}:{' '}
                {showPercentages
                  ? `${slice.percentage.toFixed(1)}%`
                  : slice.value}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

// Helper function to create pie slice path
function createPieSlicePath(cx, cy, r, startAngle, endAngle, innerRadius = 0) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';

  if (innerRadius > 0) {
    // Donut chart
    const innerStart = polarToCartesian(cx, cy, innerRadius, endAngle);
    const innerEnd = polarToCartesian(cx, cy, innerRadius, startAngle);

    return [
      'M',
      start.x,
      start.y,
      'A',
      r,
      r,
      0,
      largeArcFlag,
      0,
      end.x,
      end.y,
      'L',
      innerEnd.x,
      innerEnd.y,
      'A',
      innerRadius,
      innerRadius,
      0,
      largeArcFlag,
      1,
      innerStart.x,
      innerStart.y,
      'Z',
    ].join(' ');
  } else {
    // Pie chart
    return [
      'M',
      cx,
      cy,
      'L',
      start.x,
      start.y,
      'A',
      r,
      r,
      0,
      largeArcFlag,
      0,
      end.x,
      end.y,
      'Z',
    ].join(' ');
  }
}

function polarToCartesian(cx, cy, r, angleDegrees) {
  const angleRadians = ((angleDegrees - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(angleRadians),
    y: cy + r * Math.sin(angleRadians),
  };
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  centerLabel: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
  },
  centerText: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  legend: {
    marginTop: 20,
    alignSelf: 'stretch',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 3,
    marginRight: 10,
  },
  legendLabel: {
    fontSize: 14,
    color: '#333',
  },
});

export default PieChart;
