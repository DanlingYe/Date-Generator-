import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Animated,
  Dimensions,
  Switch,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { DATE_IDEAS } from './data/dates';

const { width, height } = Dimensions.get('window');

const THEME = {
  bg: '#FFF5F8',
  card: '#FFFFFF',
  cardBorder: '#FFD1E1',
  primary: '#FF7AA8',
  primaryDark: '#D94E82',
  accent: '#FFE3EC',
  restBg: '#F4EEFF',
  restBorder: '#D5C2FF',
  textMain: '#4A2C3A',
  textMuted: '#8C6275',
};

const WEATHER_OPTIONS = [
  { id: 'sunny', label: '☀️ Sunny' },
  { id: 'cloudy', label: '☁️ Cloudy' },
  { id: 'rainy', label: '🌧️ Rainy' },
  { id: 'snowy', label: '❄️ Snowy' },
];

const TIME_OPTIONS = [
  { id: 'morning', label: '🌅 Morning' },
  { id: 'afternoon', label: '🌤️ Afternoon' },
  { id: 'evening', label: '🌆 Evening' },
  { id: 'night', label: '🌙 Night' },
];

const DURATION_OPTIONS = [
  { id: 1.5, label: '1–2 hrs' },
  { id: 3, label: '2–3 hrs' },
  { id: 4, label: '3–4 hrs' },
  { id: 6, label: '4+ hrs' },
];

const FallingPetal = ({ delay, startX }) => {
  const translateY = useRef(new Animated.Value(-30)).current;
  const translateX = useRef(new Animated.Value(startX)).current;
  const rotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animate = () => {
      translateY.setValue(-30);
      translateX.setValue(startX);
      rotate.setValue(0);

      Animated.parallel([
        Animated.timing(translateY, {
          toValue: height + 40,
          duration: 7500,
          delay,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(translateX, {
            toValue: startX + 35,
            duration: 3750,
            delay,
            useNativeDriver: true,
          }),
          Animated.timing(translateX, {
            toValue: startX - 25,
            duration: 3750,
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(rotate, {
          toValue: 1,
          duration: 7500,
          delay,
          useNativeDriver: true,
        }),
      ]).start(() => animate());
    };

    animate();
  }, [delay, startX, translateY, translateX, rotate]);

  const spin = rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.Text
      style={[
        styles.petal,
        {
          transform: [{ translateX }, { translateY }, { rotate: spin }],
        },
      ]}
    >
      🌸
    </Animated.Text>
  );
};

export default function App() {
  const [weather, setWeather] = useState('sunny');
  const [timeOfDay, setTimeOfDay] = useState('evening');
  const [availableHours, setAvailableHours] = useState(3);
  const [includeRestDays, setIncludeRestDays] = useState(true);
  const [onlyRestDays, setOnlyRestDays] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [matchingCount, setMatchingCount] = useState(0);

  const getFilteredDates = () => {
    return DATE_IDEAS.filter((item) => {
      if (onlyRestDays && !item.isRestDay) return false;
      if (!includeRestDays && item.isRestDay) return false;

      const weatherMatch = item.weather.includes(weather);
      const timeMatch = item.timeOfDay.includes(timeOfDay);
      const durationMatch = item.minHours <= availableHours;

      return weatherMatch && timeMatch && durationMatch;
    });
  };

  useEffect(() => {
    const matches = getFilteredDates();
    setMatchingCount(matches.length);
  }, [weather, timeOfDay, availableHours, includeRestDays, onlyRestDays]);

  const pickRandomDate = () => {
    const matches = getFilteredDates();
    if (matches.length === 0) {
      setSelectedDate({
        id: 'fallback-rest',
        title: 'Emergency Bunny Rest Day!',
        neighborhood: 'Your Couch',
        category: 'Cozy Rest Day',
        isRestDay: true,
        items: ['Blankets', 'Tea or Cocoa', 'Zero stress'],
        cost: '$0',
        driveTime: '0 mins (Stay home!)',
        difficulty: '1/5 - Nap Level',
        description:
          'No outdoor/outing dates matched those exact filters—so the bunnies decree a cozy stay-inside rest day!',
      });
      return;
    }

    let pool = matches;
    if (selectedDate && matches.length > 1) {
      pool = matches.filter((d) => d.id !== selectedDate.id);
    }

    const randomPick = pool[Math.floor(Math.random() * pool.length)];
    setSelectedDate(randomPick);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <FallingPetal delay={0} startX={width * 0.1} />
        <FallingPetal delay={1800} startX={width * 0.35} />
        <FallingPetal delay={3400} startX={width * 0.65} />
        <FallingPetal delay={5000} startX={width * 0.85} />
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Text style={styles.bunnyHeader}>🌸🐰🌸</Text>
          <Text style={styles.title}>Sakura Bunny Dates</Text>
          <Text style={styles.subtitle}>
            Rochester, NY Date Picker & Cozy Rest Days
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>1. Today’s Weather</Text>
          <View style={styles.pillRow}>
            {WEATHER_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.id}
                style={[
                  styles.pill,
                  weather === opt.id && styles.pillActive,
                ]}
                onPress={() => setWeather(opt.id)}
              >
                <Text
                  style={[
                    styles.pillText,
                    weather === opt.id && styles.pillTextActive,
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.sectionTitle}>2. Time of Day</Text>
          <View style={styles.pillRow}>
            {TIME_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.id}
                style={[
                  styles.pill,
                  timeOfDay === opt.id && styles.pillActive,
                ]}
                onPress={() => setTimeOfDay(opt.id)}
              >
                <Text
                  style={[
                    styles.pillText,
                    timeOfDay === opt.id && styles.pillTextActive,
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.sectionTitle}>3. Time Available</Text>
          <View style={styles.pillRow}>
            {DURATION_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.id}
                style={[
                  styles.pill,
                  availableHours === opt.id && styles.pillActive,
                ]}
                onPress={() => setAvailableHours(opt.id)}
              >
                <Text
                  style={[
                    styles.pillText,
                    availableHours === opt.id && styles.pillTextActive,
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.divider} />

          <View style={styles.toggleRow}>
            <View style={styles.toggleTextWrap}>
              <Text style={styles.toggleTitle}>🐇 Include Cozy Rest Days</Text>
              <Text style={styles.toggleDesc}>
                Mix in stay-inside & do-nothing days
              </Text>
            </View>
            <Switch
              value={includeRestDays}
              onValueChange={(val) => {
                setIncludeRestDays(val);
                if (!val) setOnlyRestDays(false);
              }}
              trackColor={{ false: '#E6CED8', true: THEME.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.toggleTextWrap}>
              <Text style={styles.toggleTitle}>🛌 Sleepy Bunny Mode Only</Text>
              <Text style={styles.toggleDesc}>
                Only pick stay-home & do-nothing dates
              </Text>
            </View>
            <Switch
              value={onlyRestDays}
              onValueChange={(val) => {
                setOnlyRestDays(val);
                if (val) setIncludeRestDays(true);
              }}
              trackColor={{ false: '#E6CED8', true: '#A78BFA' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        <TouchableOpacity style={styles.pickButton} onPress={pickRandomDate}>
          <Text style={styles.pickButtonText}>
            🐰 Pick a Date ({matchingCount} matches) 🌸
          </Text>
        </TouchableOpacity>

        {selectedDate && (
          <View
            style={[
              styles.resultCard,
              selectedDate.isRestDay && styles.restResultCard,
            ]}
          >
            <View style={styles.badgeRow}>
              <View
                style={[
                  styles.badge,
                  selectedDate.isRestDay && styles.restBadge,
                ]}
              >
                <Text style={styles.badgeText}>
                  {selectedDate.isRestDay
                    ? '🐇 Stay-Inside Rest Day'
                    : `🌸 ${selectedDate.category}`}
                </Text>
              </View>
              <Text style={styles.neighborhoodText}>
                📍 {selectedDate.neighborhood}
              </Text>
            </View>

            <Text style={styles.resultTitle}>{selectedDate.title}</Text>
            <Text style={styles.resultDescription}>
              {selectedDate.description}
            </Text>

            <View style={styles.statsGrid}>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>💰 Est. Cost</Text>
                <Text style={styles.statValue}>{selectedDate.cost}</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>🚗 Drive Time</Text>
                <Text style={styles.statValue}>{selectedDate.driveTime}</Text>
              </View>
              <View style={styles.statBoxFull}>
                <Text style={styles.statLabel}>
                  🐾 Physical Activity Difficulty
                </Text>
                <Text style={styles.statValue}>{selectedDate.difficulty}</Text>
              </View>
            </View>

            <View style={styles.itemsSection}>
              <Text style={styles.itemsHeader}>🎒 Items Needed:</Text>
              {selectedDate.items.map((item, index) => (
                <Text key={index} style={styles.itemBullet}>
                  • {item}
                </Text>
              ))}
            </View>

            <TouchableOpacity
              style={styles.rerollButton}
              onPress={pickRandomDate}
            >
              <Text style={styles.rerollText}>🔄 Hop to Another Idea</Text>
            </TouchableOpacity>
          </View>
        )}

        <Text style={styles.footer}>
          Made with 🌸 & 🐰 for Rochester, NY
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: THEME.bg,
  },
  petal: {
    position: 'absolute',
    fontSize: 18,
    opacity: 0.65,
  },
  container: {
    padding: 18,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 18,
  },
  bunnyHeader: {
    fontSize: 32,
    marginBottom: 4,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: THEME.primaryDark,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 13,
    color: THEME.textMuted,
    marginTop: 2,
    fontWeight: '500',
  },
  card: {
    backgroundColor: THEME.card,
    borderRadius: 22,
    padding: 16,
    borderWidth: 2,
    borderColor: THEME.cardBorder,
    shadowColor: '#FF7AA8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.textMain,
    marginBottom: 8,
    marginTop: 6,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  pill: {
    backgroundColor: THEME.accent,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  pillActive: {
    backgroundColor: THEME.primary,
    borderColor: THEME.primaryDark,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '600',
    color: THEME.textMain,
  },
  pillTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: THEME.cardBorder,
    marginVertical: 12,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 6,
  },
  toggleTextWrap: {
    flex: 1,
    paddingRight: 10,
  },
  toggleTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.textMain,
  },
  toggleDesc: {
    fontSize: 12,
    color: THEME.textMuted,
  },
  pickButton: {
    backgroundColor: THEME.primaryDark,
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: 'center',
    marginTop: 18,
    shadowColor: THEME.primaryDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  pickButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  resultCard: {
    backgroundColor: THEME.card,
    borderRadius: 24,
    padding: 18,
    marginTop: 20,
    borderWidth: 2.5,
    borderColor: THEME.primary,
    shadowColor: '#FF7AA8',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 5,
  },
  restResultCard: {
    backgroundColor: THEME.restBg,
    borderColor: THEME.restBorder,
  },
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  badge: {
    backgroundColor: THEME.accent,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  restBadge: {
    backgroundColor: '#E5D9FF',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: THEME.primaryDark,
  },
  neighborhoodText: {
    fontSize: 12,
    fontWeight: '600',
    color: THEME.textMuted,
  },
  resultTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: THEME.textMain,
    marginBottom: 6,
  },
  resultDescription: {
    fontSize: 14,
    lineHeight: 20,
    color: THEME.textMuted,
    marginBottom: 14,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 14,
  },
  statBox: {
    width: '48.5%',
    backgroundColor: '#FFF8FA',
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
  },
  statBoxFull: {
    width: '100%',
    backgroundColor: '#FFF8FA',
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: THEME.textMuted,
    marginBottom: 2,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '800',
    color: THEME.textMain,
  },
  itemsSection: {
    backgroundColor: '#FFF8FA',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: THEME.cardBorder,
  },
  itemsHeader: {
    fontSize: 13,
    fontWeight: '800',
    color: THEME.textMain,
    marginBottom: 6,
  },
  itemBullet: {
    fontSize: 13,
    color: THEME.textMain,
    marginBottom: 3,
    paddingLeft: 4,
  },
  rerollButton: {
    marginTop: 14,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: THEME.accent,
    alignItems: 'center',
  },
  rerollText: {
    fontSize: 14,
    fontWeight: '700',
    color: THEME.primaryDark,
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    color: THEME.textMuted,
    marginTop: 24,
  },
});
