// src/screens/User Screens/CountdownTimer.js
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';

const CountdownTimer = ({ endDate }) => {
  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [endDate]);

  function calculateTimeLeft() {
    if (!endDate) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    
    const difference = new Date(endDate) - new Date();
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

  if (!endDate) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>No time limit</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Time remaining:</Text>
      <View style={styles.timerContainer}>
        <View style={styles.timeUnit}>
          <Text style={styles.timeValue}>{timeLeft.days}</Text>
          <Text style={styles.timeLabel}>Days</Text>
        </View>
        <Text style={styles.colon}>:</Text>
        <View style={styles.timeUnit}>
          <Text style={styles.timeValue}>{timeLeft.hours}</Text>
          <Text style={styles.timeLabel}>Hours</Text>
        </View>
        <Text style={styles.colon}>:</Text>
        <View style={styles.timeUnit}>
          <Text style={styles.timeValue}>{timeLeft.minutes}</Text>
          <Text style={styles.timeLabel}>Mins</Text>
        </View>
        <Text style={styles.colon}>:</Text>
        <View style={styles.timeUnit}>
          <Text style={styles.timeValue}>{timeLeft.seconds}</Text>
          <Text style={styles.timeLabel}>Secs</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  text: {
    fontSize: 14,
    color: '#666',
  },
  label: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeUnit: {
    alignItems: 'center',
    marginHorizontal: 2,
  },
  timeValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    backgroundColor: '#f8f9fa',
    padding: 4,
    borderRadius: 4,
    minWidth: 30,
    textAlign: 'center',
  },
  timeLabel: {
    fontSize: 10,
    color: '#666',
    marginTop: 2,
  },
  colon: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginHorizontal: 2,
  },
});

export default CountdownTimer;