import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, shadows } from '../theme';
import EmptyState from '../components/EmptyState';
import api from '../utils/api';

export default function DeliveriesScreen({ navigation }) {
  const [tab, setTab] = useState('active'); // 'active' or 'new'
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await api.get('/delivery/orders');
      if (response.data.success) {
        setOrders(response.data.data.orders || []);
      }
    } catch (e) {
      console.error('Failed to fetch orders', e);
    } finally {
      setLoading(false);
    }
  };

  const activeOrders = orders.filter(o => ['ACCEPTED', 'OUT_FOR_DELIVERY'].includes(o.deliveryStatus));
  const newRequests = orders.filter(o => o.deliveryStatus === 'PENDING_DELIVERY_PARTNER');
  const currentActiveOrder = activeOrders[0]; // Just showing the first one as active


  const renderActiveOrder = () => (
    <TouchableOpacity 
      style={styles.activeCard}
      onPress={() => navigation.navigate('DeliveryWorkflow', { order: currentActiveOrder })}
    >
      <View style={styles.activeHeader}>
        <Text style={styles.activeTitle}>Ongoing Delivery</Text>
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>{currentActiveOrder.deliveryStatus?.replace(/_/g, ' ').toUpperCase() || 'ACCEPTED'}</Text>
        </View>
      </View>
      <View style={styles.divider} />
      <Text style={styles.orderId}>{currentActiveOrder.orderId}</Text>
      
      <View style={styles.timeline}>
        <View style={styles.timelineDot} />
        <View style={styles.timelineLine} />
        <View style={[styles.timelineDot, { backgroundColor: colors.border }]} />
      </View>
      <View style={styles.timelineContent}>
        <View style={styles.timelineRow}>
          <Text style={styles.locationTitle}>Pickup</Text>
          <Text style={styles.locationSubtitle}>Store Location</Text>
        </View>
        <View style={[styles.timelineRow, { marginTop: 24 }]}>
          <Text style={styles.locationTitle}>Delivery</Text>
          <Text style={styles.locationSubtitle}>{currentActiveOrder.shippingAddress?.street}</Text>
        </View>
      </View>

      <TouchableOpacity 
        style={styles.trackBtn}
        onPress={() => navigation.navigate('LiveTracking')}
      >
        <Ionicons name="navigate" size={16} color="#fff" />
        <Text style={styles.trackBtnText}>Track Route</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderNewRequest = ({ item }) => (
    <TouchableOpacity 
      style={styles.card}
      onPress={() => navigation.navigate('OrderDetails', { order: item })}
    >
      <View style={styles.reqHeader}>
        <Text style={styles.reqId}>{item.orderId}</Text>
        <Text style={styles.earnings}>Est. ₹{item.totalAmount ? (item.totalAmount * 0.1).toFixed(0) : '45'}</Text>
      </View>
      <View style={styles.locationRow}>
        <Ionicons name="storefront" size={16} color={colors.primary} />
        <Text style={styles.locationText}>Store Location</Text>
      </View>
      <View style={styles.locationRow}>
        <Ionicons name="location" size={16} color={colors.secondary} />
        <Text style={styles.locationText}>{item.shippingAddress?.street}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.tabs}>
        <TouchableOpacity 
          style={[styles.tab, tab === 'active' && styles.activeTab]}
          onPress={() => setTab('active')}
        >
          <Text style={[styles.tabText, tab === 'active' && styles.activeTabText]}>Active ({activeOrders.length})</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, tab === 'new' && styles.activeTab]}
          onPress={() => setTab('new')}
        >
          <Text style={[styles.tabText, tab === 'new' && styles.activeTabText]}>New Requests ({newRequests.length})</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : tab === 'active' ? (
        <View style={styles.content}>
          {currentActiveOrder ? renderActiveOrder() : (
            <EmptyState 
              icon="checkmark-circle-outline" 
              title="No Active Deliveries" 
              message="You don't have any ongoing deliveries." 
            />
          )}
        </View>
      ) : (
        <FlatList
          contentContainerStyle={styles.list}
          data={newRequests}
          keyExtractor={(item) => item._id}
          renderItem={renderNewRequest}
          onRefresh={fetchOrders}
          refreshing={loading}
          ListEmptyComponent={
            <EmptyState 
              icon="cube-outline" 
              title="No New Requests" 
              message="You have no new delivery requests right now. Take a break!" 
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: colors.primary,
  },
  tabText: {
    fontSize: 16,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  activeTabText: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  content: {
    padding: spacing.md,
  },
  list: {
    padding: spacing.md,
  },
  activeCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  activeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  activeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primary,
  },
  statusBadge: {
    backgroundColor: colors.warning,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  statusText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
  orderId: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: spacing.md,
  },
  timeline: {
    position: 'absolute',
    left: 20,
    top: 115,
    bottom: 80,
    width: 2,
    alignItems: 'center',
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.secondary,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: colors.border,
  },
  timelineContent: {
    paddingLeft: spacing.xl,
    marginBottom: spacing.lg,
  },
  timelineRow: {
    marginBottom: spacing.sm,
  },
  locationTitle: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  locationSubtitle: {
    fontSize: 16,
    color: colors.text,
    fontWeight: '500',
  },
  trackBtn: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.md,
  },
  trackBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: spacing.sm,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  reqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  reqId: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  earnings: {
    fontWeight: 'bold',
    color: colors.secondary,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  locationText: {
    marginLeft: spacing.sm,
    color: colors.textSecondary,
  },
});
