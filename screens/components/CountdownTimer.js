// components/CountdownTimer.js
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';

const CountdownTimer = ({ endDate }) => {
  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  function calculateTimeLeft() {
    const difference = endDate - new Date();
    let timeLeft = {};

    if (difference > 0) {
      timeLeft = {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60)
      };
    }

    return timeLeft;
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearTimeout(timer);
  });

  const timerComponents = [];

  Object.keys(timeLeft).forEach(interval => {
    if (!timeLeft[interval]) {
      return;
    }

    timerComponents.push(
      <Text key={interval} style={styles.timerText}>
        {timeLeft[interval]} {interval}{" "}
      </Text>
    );
  });

  return (
    <View style={styles.container}>
      {timerComponents.length ? (
        <View style={styles.timerContainer}>
          {timeLeft.days > 0 && (
            <Text style={styles.timerComponent}>
              <Text style={styles.timerNumber}>{timeLeft.days}</Text>
              <Text style={styles.timerLabel}>d</Text>
            </Text>
          )}
          <Text style={styles.timerComponent}>
            <Text style={styles.timerNumber}>{timeLeft.hours}</Text>
            <Text style={styles.timerLabel}>h</Text>
          </Text>
          <Text style={styles.timerComponent}>
            <Text style={styles.timerNumber}>{timeLeft.minutes}</Text>
            <Text style={styles.timerLabel}>m</Text>
          </Text>
          <Text style={styles.timerComponent}>
            <Text style={styles.timerNumber}>{timeLeft.seconds}</Text>
            <Text style={styles.timerLabel}>s</Text>
          </Text>
        </View>
      ) : (
        <Text style={styles.timerText}>Time's up!</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  timerContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  timerComponent: {
    alignItems: 'center',
    marginHorizontal: 5,
  },
  timerNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  timerLabel: {
    fontSize: 12,
    color: '#7f8c8d',
  },
  timerText: {
    fontSize: 16,
    color: '#2c3e50',
  },
});

export default CountdownTimer;