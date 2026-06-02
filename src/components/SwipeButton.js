import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, PanResponder } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius } from '../theme';

const THUMB_SIZE = 56;

export default function SwipeButton({ title, onSwipeComplete }) {
  const pan = useRef(new Animated.ValueXY()).current;
  const [completed, setCompleted] = useState(false);
  const [containerWidth, setContainerWidth] = useState(0);

  const maxSwipeRef = useRef(0);
  const completedRef = useRef(false);

  // Keep refs in sync with state
  maxSwipeRef.current = Math.max(0, containerWidth - THUMB_SIZE - 8);
  completedRef.current = completed;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (e, gesture) => {
        const max = maxSwipeRef.current;
        if (!completedRef.current && max > 0) {
          const newX = Math.max(0, Math.min(gesture.dx, max));
          pan.setValue({ x: newX, y: 0 });
        }
      },
      onPanResponderRelease: (e, gesture) => {
        const max = maxSwipeRef.current;
        if (!completedRef.current && max > 0) {
          if (gesture.dx > max * 0.75) {
            setCompleted(true);
            Animated.spring(pan, {
              toValue: { x: max, y: 0 },
              useNativeDriver: false,
            }).start(() => {
              if (onSwipeComplete) onSwipeComplete();
            });
          } else {
            Animated.spring(pan, {
              toValue: { x: 0, y: 0 },
              useNativeDriver: false,
            }).start();
          }
        }
      },
    })
  ).current;

  return (
    <View 
      style={styles.container} 
      onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
    >
      <View style={styles.track}>
        <Text style={styles.title}>{completed ? 'Accepted' : title}</Text>
      </View>
      <Animated.View
        style={[
          styles.thumb,
          { transform: [{ translateX: pan.x }] },
          completed && { backgroundColor: colors.success }
        ]}
        {...panResponder.panHandlers}
      >
        <Ionicons name="chevron-forward" size={24} color="#fff" />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 64,
    width: '100%',
    backgroundColor: '#EAECEF',
    borderRadius: radius.round,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  track: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: colors.textSecondary,
    fontSize: 16,
    fontWeight: 'bold',
  },
  thumb: {
    height: THUMB_SIZE,
    width: THUMB_SIZE,
    backgroundColor: colors.primary,
    borderRadius: radius.round,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
});
