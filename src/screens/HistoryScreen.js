import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, shadows } from '../theme';
import EmptyState from '../components/EmptyState';
import api from '../utils/api';

export default function HistoryScreen({ navigation }) {
  const [filter, setFilter] = useState('all'); // all, delivered, failed
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const response = await api.get('/delivery/orders');
      if (response.data.success) {
        const pastOrders = (response.data.data.orders || []).filter(o => 
          ['DELIVERED', 'CANCELLED', 'RETURNED'].includes(o.deliveryStatus)
        );
        setHistory(pastOrders);
      }
    } catch (e) {
      console.error('Failed to fetch history', e);
    } finally {
      setLoading(false);
    }
  };

  const filteredData = history.filter(item => {
    if (filter === 'all') return true;
    if (filter === 'delivered') return item.deliveryStatus === 'DELIVERED';
    if (filter === 'failed') return ['CANCELLED', 'RETURNED'].includes(item.deliveryStatus);
    return true;
  });

  const renderItem = ({ item }) => {
    const isFailed = ['CANCELLED', 'RETURNED'].includes(item.deliveryStatus);
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.orderId}>{item.orderId}</Text>
          <View style={[styles.statusBadge, isFailed && styles.statusBadgeFailed]}>
            <Text style={[styles.statusText, isFailed && styles.statusTextFailed]}>
              {item.deliveryStatus?.toUpperCase() || 'UNKNOWN'}
            </Text>
          </View>
        </View>

        <View style={styles.locationRow}>
          <Ionicons name="storefront" size={16} color={colors.textSecondary} />
          <Text style={styles.locationText}>Store Location</Text>
        </View>
        <View style={styles.locationRow}>
          <Ionicons name="location" size={16} color={colors.textSecondary} />
          <Text style={styles.locationText}>{item.shippingAddress?.street}</Text>
        </View>

        <View style={styles.footer}>
          <Text style={styles.dateText}>{new Date(item.updatedAt || item.createdAt).toLocaleDateString()} • {new Date(item.updatedAt || item.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</Text>
          {!isFailed && <Text style={styles.amountText}>+ ₹{item.totalAmount ? (item.totalAmount * 0.1).toFixed(0) : '45'}</Text>}
          {isFailed && <Text style={styles.reasonText}>Cancelled/Failed</Text>}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.navHeader}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Delivery History</Text>
          <View style={{width: 48}} />
        </View>

        <View style={styles.filterContainer}>
          <TouchableOpacity 
            style={[styles.filterBtn, filter === 'all' && styles.filterBtnActive]}
            onPress={() => setFilter('all')}
          >
            <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>All</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.filterBtn, filter === 'delivered' && styles.filterBtnActive]}
            onPress={() => setFilter('delivered')}
          >
            <Text style={[styles.filterText, filter === 'delivered' && styles.filterTextActive]}>Delivered</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.filterBtn, filter === 'failed' && styles.filterBtnActive]}
            onPress={() => setFilter('failed')}
          >
            <Text style={[styles.filterText, filter === 'failed' && styles.filterTextActive]}>Failed</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={{ flex: 1, justifyContent: 'center' }}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : filteredData.length === 0 ? (
          <EmptyState 
            icon="document-text-outline" 
            title="No History Found" 
            message={`You have no ${filter} deliveries in your history.`} 
          />
        ) : (
          <FlatList
            contentContainerStyle={styles.list}
            data={filteredData}
            keyExtractor={item => item._id}
            renderItem={renderItem}
            onRefresh={fetchHistory}
            refreshing={loading}
          />
        )}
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
    padding: spacing.md,
  },
  backButton: {
    padding: spacing.xs,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  filterContainer: {
    flexDirection: 'row',
    padding: spacing.md,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  filterBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.round,
    marginRight: spacing.sm,
    backgroundColor: colors.background,
  },
  filterBtnActive: {
    backgroundColor: colors.primary,
  },
  filterText: {
    color: colors.textSecondary,
    fontWeight: '500',
  },
  filterTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  list: {
    padding: spacing.md,
  },
  card: {
    backgroundColor: colors.card,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.md,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  orderId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
  },
  statusBadge: {
    backgroundColor: '#E6F4EA', // Light Green
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  statusBadgeFailed: {
    backgroundColor: '#FCE8E6', // Light Red
  },
  statusText: {
    color: colors.secondary,
    fontWeight: 'bold',
    fontSize: 12,
  },
  statusTextFailed: {
    color: colors.error,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  locationText: {
    marginLeft: spacing.sm,
    color: colors.textSecondary,
    fontSize: 14,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  dateText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  amountText: {
    fontWeight: 'bold',
    color: colors.secondary,
    fontSize: 16,
  },
  reasonText: {
    fontSize: 12,
    color: colors.error,
    fontStyle: 'italic',
  },
});
