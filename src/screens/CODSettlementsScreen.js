import React, { useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../context/AuthContext';
import { colors, spacing, radius, shadows } from '../theme';

export default function CODSettlementsScreen({ navigation }) {
  const { user, updateUser } = useContext(AuthContext);

  const handleDeposit = (method) => {
    if (user.earnings.codCollected <= 0) {
      const msg = 'No pending COD cash to deposit at this time.';
      Platform.OS === 'web' ? window.alert(msg) : Alert.alert('Notice', msg);
      return;
    }

    // Simulate depositing the COD cash
    updateUser({
      earnings: {
        ...user.earnings,
        codCollected: 0
      }
    });

    const msg = `Successfully deposited ₹${user.earnings.codCollected} via ${method}. Your pending balance is cleared!`;
    Platform.OS === 'web' ? window.alert(msg) : Alert.alert('Success', msg);
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.navHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>COD Settlements</Text>
        <View style={{width: 48}} />
      </View>

      <ScrollView style={styles.container}>
        <View style={styles.balanceCard}>
          <Ionicons name="cash" size={48} color={colors.warning} style={styles.icon} />
          <Text style={styles.balanceLabel}>Pending Cash to Deposit</Text>
          <Text style={styles.balanceAmount}>₹{user.earnings.codCollected}</Text>
          {user.earnings.codCollected > 0 ? (
            <Text style={styles.warningText}>Please deposit this cash to continue receiving orders.</Text>
          ) : (
            <Text style={styles.successText}>You are all caught up!</Text>
          )}
        </View>

        <Text style={styles.sectionTitle}>Select Deposit Method</Text>

        <TouchableOpacity 
          style={[styles.depositMethod, user.earnings.codCollected === 0 && styles.disabledMethod]}
          onPress={() => handleDeposit('UPI Payment')}
          disabled={user.earnings.codCollected === 0}
        >
          <View style={styles.methodIconWrapper}>
            <Ionicons name="phone-portrait-outline" size={24} color={colors.primary} />
          </View>
          <View style={styles.methodTextWrapper}>
            <Text style={styles.methodTitle}>Pay via UPI App</Text>
            <Text style={styles.methodSubtitle}>Instant settlement using GPay, PhonePe, Paytm</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.border} />
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.depositMethod, user.earnings.codCollected === 0 && styles.disabledMethod]}
          onPress={() => handleDeposit('Hub Drop-off')}
          disabled={user.earnings.codCollected === 0}
        >
          <View style={styles.methodIconWrapper}>
            <Ionicons name="storefront-outline" size={24} color={colors.secondary} />
          </View>
          <View style={styles.methodTextWrapper}>
            <Text style={styles.methodTitle}>Deposit at Hub</Text>
            <Text style={styles.methodSubtitle}>Hand over cash to your manager</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.border} />
        </TouchableOpacity>

        <View style={styles.infoBox}>
          <Ionicons name="information-circle-outline" size={24} color={colors.textSecondary} />
          <Text style={styles.infoText}>
            COD limits: If your pending cash exceeds ₹2000, your account will be temporarily blocked from receiving new orders until the balance is settled.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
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
  container: {
    flex: 1,
    padding: spacing.lg,
  },
  balanceCard: {
    backgroundColor: colors.card,
    padding: spacing.xl,
    borderRadius: radius.lg,
    alignItems: 'center',
    marginBottom: spacing.xxl,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  icon: {
    marginBottom: spacing.md,
  },
  balanceLabel: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  balanceAmount: {
    fontSize: 48,
    fontWeight: 'bold',
    color: colors.warning,
    marginBottom: spacing.sm,
  },
  warningText: {
    color: colors.error,
    fontSize: 14,
    textAlign: 'center',
  },
  successText: {
    color: colors.success,
    fontSize: 14,
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.md,
  },
  depositMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  disabledMethod: {
    opacity: 0.5,
  },
  methodIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  methodTextWrapper: {
    flex: 1,
  },
  methodTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
  },
  methodSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: colors.background,
    padding: spacing.md,
    borderRadius: radius.md,
    marginTop: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoText: {
    flex: 1,
    marginLeft: spacing.sm,
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
});
