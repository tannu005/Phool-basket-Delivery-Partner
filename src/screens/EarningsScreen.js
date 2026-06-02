import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../context/AuthContext';
import { colors, spacing, radius, shadows } from '../theme';

export default function EarningsScreen({ navigation }) {
  const { user, updateUser } = React.useContext(AuthContext);

  const handleWithdraw = () => {
    if (user.earnings.availableBalance <= 0) {
      const msg = 'No funds available to withdraw.';
      Platform.OS === 'web' ? window.alert(msg) : Alert.alert('Notice', msg);
      return;
    }
    
    // Simulate withdrawal by setting balance to 0
    updateUser({
      earnings: {
        ...user.earnings,
        availableBalance: 0
      }
    });
    
    const msg = `Successfully initiated withdrawal of ₹${user.earnings.availableBalance} to your bank account.`;
    Platform.OS === 'web' ? window.alert(msg) : Alert.alert('Success', msg);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Earnings & Wallet</Text>
      </View>

      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Available Balance</Text>
        <Text style={styles.balanceAmount}>₹{user.earnings.availableBalance}</Text>
        <TouchableOpacity style={styles.withdrawBtn} onPress={handleWithdraw}>
          <Text style={styles.withdrawBtnText}>WITHDRAW</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.statBox}>
          <Text style={styles.statBoxLabel}>Today</Text>
          <Text style={styles.statBoxAmount}>₹{user.earnings.today}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statBoxLabel}>This Week</Text>
          <Text style={styles.statBoxAmount}>₹{user.earnings.weekly}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statBoxLabel}>This Month</Text>
          <Text style={styles.statBoxAmount}>₹{user.earnings.monthly}</Text>
        </View>
        <View style={[styles.statBox, { backgroundColor: colors.warning }]}>
          <Text style={[styles.statBoxLabel, { color: '#fff' }]}>COD Cash to Deposit</Text>
          <Text style={[styles.statBoxAmount, { color: '#fff' }]}>₹{user.earnings.codCollected}</Text>
        </View>
      </View>

      <View style={styles.menuList}>
        <TouchableOpacity 
          style={styles.menuItem}
          onPress={() => navigation.navigate('History')}
        >
          <Ionicons name="list" size={24} color={colors.textSecondary} />
          <Text style={styles.menuText}>Earning History</Text>
          <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.menuItem} 
          onPress={() => navigation.navigate('CODSettlements')}
        >
          <Ionicons name="cash-outline" size={24} color={colors.textSecondary} />
          <Text style={styles.menuText}>COD Settlements</Text>
          <Ionicons name="checkmark-circle" size={20} color={colors.success} />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: spacing.md,
    backgroundColor: colors.primary,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  balanceCard: {
    backgroundColor: colors.card,
    margin: spacing.md,
    padding: spacing.xl,
    borderRadius: radius.lg,
    alignItems: 'center',
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  balanceLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  balanceAmount: {
    fontSize: 36,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.lg,
  },
  withdrawBtn: {
    backgroundColor: colors.secondary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.round,
  },
  withdrawBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.md,
    justifyContent: 'space-between',
  },
  statBox: {
    width: '48%',
    backgroundColor: colors.card,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.md,
    alignItems: 'center',
  },
  statBoxLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  statBoxAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
  },
  menuList: {
    backgroundColor: colors.card,
    marginTop: spacing.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  menuText: {
    flex: 1,
    marginLeft: spacing.md,
    fontSize: 16,
    color: colors.text,
  },
});
