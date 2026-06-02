import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, shadows } from '../theme';
import SwipeButton from '../components/SwipeButton';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';

export default function OrderDetailsScreen({ route, navigation }) {
  const { order } = route.params;
  const { user, updateUser } = React.useContext(AuthContext);

  const handleAccept = async () => {
    try {
      await api.patch(`/delivery/orders/${order._id || order.id}/status`, { status: 'accepted' });
      navigation.goBack();
      navigation.navigate('DeliveryWorkflow', { order });
    } catch (e) {
      console.error('Failed to accept order', e);
      alert('Failed to accept order. It might have been assigned to someone else.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container}>
        <View style={styles.navHeader}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Order Details</Text>
          <View style={{width: 48}} />
        </View>

        <View style={styles.card}>
          <View style={styles.headerRow}>
            <Text style={styles.orderId}>{order.orderNumber || order.id}</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{order.payment?.method || order.paymentMethod}</Text>
            </View>
          </View>
          <Text style={styles.amount}>Order Value: ₹{order.pricing?.total || order.amount || 0}</Text>
          {(order.payment?.method === 'COD' || order.paymentMethod === 'COD') && (
            <Text style={styles.codAlert}>Collect Cash: ₹{order.pricing?.total || order.amount || 0}</Text>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Addresses</Text>
          
          <View style={styles.addressBlock}>
            <View style={styles.iconContainer}>
              <Ionicons name="storefront" size={20} color={colors.primary} />
            </View>
            <View style={styles.addressTextContainer}>
              <Text style={styles.addressTitle}>Pickup: Store Location</Text>
              <Text style={styles.addressText}>Central Florist Hub, DLF Phase 3</Text>
            </View>
          </View>

          <View style={styles.addressBlock}>
            <View style={styles.iconContainer}>
              <Ionicons name="location" size={20} color={colors.secondary} />
            </View>
            <View style={styles.addressTextContainer}>
              <Text style={styles.addressTitle}>Delivery: {order.shippingAddress?.fullName || 'Customer'}</Text>
              <Text style={styles.addressText}>{order.shippingAddress?.street}, {order.shippingAddress?.city}</Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Customer Details</Text>
          <View style={styles.customerRow}>
            <Ionicons name="person" size={20} color={colors.textSecondary} />
            <Text style={styles.customerText}>{order.shippingAddress?.fullName || order.customerName}</Text>
          </View>
          <View style={styles.customerRow}>
            <Ionicons name="call" size={20} color={colors.textSecondary} />
            <Text style={styles.customerText}>{order.shippingAddress?.phone || order.customerPhone}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Items to Deliver</Text>
          {order.items?.map((item, index) => (
            <View key={index} style={styles.itemRow}>
              <Ionicons name="cube-outline" size={20} color={colors.textSecondary} />
              <Text style={styles.itemText}>{item.quantity ? `${item.quantity}x ` : ''}{item.name || item.product?.name || item}</Text>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Delivery Instructions</Text>
          <Text style={styles.instructionsText}>{order.deliveryInstructions || order.instructions || "None"}</Text>
        </View>

        <View style={styles.footer}>
          <TouchableOpacity 
            style={styles.rejectBtn} 
            onPress={() => {
              // Usually we wouldn't update Context, but this is a stub. We'd call an API to reject if it exists.
              navigation.goBack();
            }}
          >
            <Text style={styles.rejectBtnText}>Reject</Text>
          </TouchableOpacity>
          <View style={{ flex: 2, marginLeft: spacing.sm }}>
            <SwipeButton 
              title="Swipe to Accept" 
              onSwipeComplete={handleAccept} 
            />
          </View>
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
  },
  backButton: {
    padding: spacing.xs,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  card: {
    backgroundColor: colors.card,
    margin: spacing.md,
    marginBottom: 0,
    padding: spacing.md,
    borderRadius: radius.md,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  orderId: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  badge: {
    backgroundColor: colors.background,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  badgeText: {
    fontWeight: 'bold',
    color: colors.textSecondary,
  },
  amount: {
    fontSize: 16,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  codAlert: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.error,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: spacing.md,
    color: colors.text,
  },
  addressBlock: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  iconContainer: {
    width: 32,
    alignItems: 'center',
  },
  addressTextContainer: {
    flex: 1,
  },
  addressTitle: {
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 2,
  },
  addressText: {
    color: colors.textSecondary,
    lineHeight: 20,
  },
  customerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  customerText: {
    marginLeft: spacing.sm,
    fontSize: 16,
    color: colors.text,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  itemText: {
    marginLeft: spacing.sm,
    fontSize: 16,
    color: colors.text,
  },
  instructionsText: {
    color: colors.textSecondary,
    fontStyle: 'italic',
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    padding: spacing.md,
    marginTop: spacing.md,
    paddingBottom: spacing.xxl,
  },
  rejectBtn: {
    flex: 1,
    backgroundColor: colors.card,
    padding: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rejectBtnText: {
    color: colors.error,
    fontWeight: 'bold',
    fontSize: 16,
  },
});
