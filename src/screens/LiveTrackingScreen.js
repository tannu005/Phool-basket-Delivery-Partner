import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, shadows } from '../theme';

export default function LiveTrackingScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.navHeader}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Live Tracking</Text>
          <View style={{width: 48}} />
        </View>

        {/* Mock Map Area */}
        <View style={styles.mapMock}>
          <Ionicons name="map" size={100} color={colors.border} />
          <Text style={styles.mapText}>Map Integration Placeholder</Text>
          <Text style={styles.mapSubText}>(Requires Google Maps API Key)</Text>
          
          {/* Mock Route Line */}
          <View style={styles.mockRoute}>
            <Ionicons name="location" size={32} color={colors.primary} />
            <View style={styles.dottedLine} />
            <Ionicons name="location" size={32} color={colors.secondary} />
          </View>
        </View>

        {/* Floating ETA Card */}
        <View style={styles.etaCard}>
          <View style={styles.etaRow}>
            <View>
              <Text style={styles.etaValue}>12 mins</Text>
              <Text style={styles.etaLabel}>Estimated Time</Text>
            </View>
            <View style={styles.divider} />
            <View>
              <Text style={styles.etaValue}>3.5 km</Text>
              <Text style={styles.etaLabel}>Distance Left</Text>
            </View>
          </View>

          <TouchableOpacity 
            style={styles.navBtn}
            onPress={() => Linking.openURL('https://www.google.com/maps/dir/?api=1&destination=28.6139,77.2090')}
          >
            <Ionicons name="navigate" size={20} color="#fff" />
            <Text style={styles.navBtnText}>Open in Google Maps</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  navHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    padding: spacing.xs,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  mapMock: {
    flex: 1,
    backgroundColor: '#E5E9F0',
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 160, // Shift content up to avoid overlapping with etaCard
  },
  mapText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  mapSubText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  mockRoute: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xl,
    padding: spacing.lg,
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderRadius: radius.lg,
  },
  dottedLine: {
    width: 100,
    height: 0,
    borderWidth: 2,
    borderColor: colors.textSecondary,
    borderStyle: 'dashed',
    marginHorizontal: spacing.sm,
  },
  etaCard: {
    position: 'absolute',
    bottom: spacing.xxl,
    left: spacing.lg,
    right: spacing.lg,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  etaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  divider: {
    width: 1,
    backgroundColor: colors.border,
  },
  etaValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
  },
  etaLabel: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  navBtn: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.md,
  },
  navBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: spacing.sm,
  },
});
