import React, { useContext, useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, radius, shadows } from '../theme';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';

export default function DashboardScreen({ navigation }) {
  const { user, updateUser } = useContext(AuthContext);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/delivery/dashboard');
      if (res.data.success) {
        setDashboardData(res.data.data);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !dashboardData) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const { partner, todayStats, activeOrders, availableOrders } = dashboardData;

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Content wrapper for responsive max-width constraint */}
      <View style={styles.contentWrapper}>
        
        {/* Minimal Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello, {partner.name?.split(' ')[0] || user.name?.split(' ')[0]} 👋</Text>
            <Text style={styles.status}>{partner.isOnDuty ? 'Ready to hit the road' : 'Off Duty'}</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity onPress={() => navigation.navigate('Notifications')} style={styles.iconBtn}>
              <Ionicons name="notifications-outline" size={26} color={colors.text} />
              <View style={styles.notificationBadge} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('Profile')} style={styles.avatarPlaceholder}>
              {partner.avatar ? (
                <Image source={{ uri: partner.avatar }} style={{ width: 44, height: 44, borderRadius: 22 }} />
              ) : (
                <Ionicons name="person" size={20} color={colors.primary} />
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Hero Earnings Card */}
        <LinearGradient
          colors={['#FF8C00', '#FF4500']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroCard}
        >
          <View style={styles.heroTop}>
            <Text style={styles.heroTitle}>Today's Earnings</Text>
            <Ionicons name="wallet-outline" size={24} color="rgba(255,255,255,0.8)" />
          </View>
          <Text style={styles.heroAmount}>₹{todayStats.earnings}</Text>
          
          <View style={styles.heroDivider} />
          
          <View style={styles.heroBottom}>
            <View>
              <Text style={styles.heroSubtitle}>Orders Today</Text>
              <Text style={styles.heroSubAmount}>{todayStats.orders}</Text>
            </View>
            <TouchableOpacity 
              style={styles.settleBtn}
              onPress={() => navigation.navigate('CODSettlements')}
            >
              <Text style={styles.settleBtnText}>Settle</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>

        {/* Delivery Pipeline */}
        <Text style={styles.sectionTitle}>Delivery Pipeline</Text>
        <View style={styles.pipelineCard}>
          <View style={styles.pipelineStep}>
            <View style={[styles.pipelineCircle, { backgroundColor: colors.primary + '20' }]}>
              <Text style={[styles.pipelineCount, { color: colors.primary }]}>{activeOrders.length}</Text>
            </View>
            <Text style={styles.pipelineLabel}>Active</Text>
          </View>
          
          <View style={styles.pipelineConnector} />
          
          <View style={styles.pipelineStep}>
            <View style={[styles.pipelineCircle, { backgroundColor: colors.warning + '20' }]}>
              <Text style={[styles.pipelineCount, { color: colors.warning }]}>{availableOrders.length}</Text>
            </View>
            <Text style={styles.pipelineLabel}>Pending</Text>
          </View>
          
          <View style={styles.pipelineConnector} />
          
          <View style={styles.pipelineStep}>
            <View style={[styles.pipelineCircle, { backgroundColor: colors.success + '20' }]}>
              <Text style={[styles.pipelineCount, { color: colors.success }]}>{todayStats.orders}</Text>
            </View>
            <Text style={styles.pipelineLabel}>Completed</Text>
          </View>
        </View>

        {/* Total Deliveries Milestone */}
        <View style={styles.milestoneCard}>
          <View style={styles.milestoneLeft}>
            <Ionicons name="trophy" size={28} color="#FFD700" />
            <View style={{ marginLeft: spacing.md }}>
              <Text style={styles.milestoneTitle}>Lifetime Milestone</Text>
              <Text style={styles.milestoneSubtitle}>Keep up the great work!</Text>
            </View>
          </View>
          <Text style={styles.milestoneCount}>{user.stats?.totalDeliveries || todayStats.orders} <Text style={{fontSize: 14, fontWeight: 'normal'}}>Deliveries</Text></Text>
        </View>

        {/* New Requests Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>New Requests</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Deliveries')}>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>

        {availableOrders.length === 0 ? (
           <View style={styles.emptyState}>
             <Ionicons name="bicycle-outline" size={48} color={colors.border} />
             <Text style={styles.emptyText}>No new requests right now.</Text>
           </View>
        ) : (
          availableOrders.map((req) => (
            <TouchableOpacity 
              key={req._id} 
              style={styles.requestCard}
              onPress={() => navigation.navigate('OrderDetails', { order: req })}
              activeOpacity={0.9}
            >
              <View style={styles.reqHeader}>
                <View style={{flexDirection: 'row', alignItems: 'center'}}>
                  <View style={styles.reqIndicator} />
                  <Text style={styles.reqId}>{req.orderNumber}</Text>
                </View>
                <View style={[styles.badge, req.payment?.method === 'COD' && styles.badgeCod]}>
                  <Text style={[styles.badgeText, req.payment?.method === 'COD' && styles.badgeTextCod]}>{req.payment?.method || 'PREPAID'}</Text>
                </View>
              </View>
              
              <View style={styles.locationContainer}>
                <View style={styles.locationTimeline}>
                  <View style={[styles.timelineDot, { borderColor: colors.primary }]} />
                  <View style={styles.timelineLine} />
                  <View style={[styles.timelineDot, { borderColor: colors.secondary, backgroundColor: colors.secondary }]} />
                </View>
                <View style={styles.locationDetails}>
                  <Text style={styles.locationText} numberOfLines={1}>Store Location</Text>
                  <View style={{height: spacing.lg}} />
                  <Text style={styles.locationText} numberOfLines={1}>{req.shippingAddress?.street}</Text>
                </View>
              </View>

              <View style={styles.reqFooter}>
                <Text style={styles.distanceText}>Est. ₹{req.pricing?.total ? (req.pricing.total * 0.1).toFixed(0) : '50'} Delivery Fee</Text>
                <View style={styles.actionButtons}>
                  <TouchableOpacity 
                    style={styles.acceptBtn}
                    onPress={() => navigation.navigate('DeliveryWorkflow', { order: req })}
                  >
                    <Text style={styles.acceptBtnText}>View & Accept</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
        
        {/* Bottom padding for scrolling */}
        <View style={{height: 40}} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA', // Sleeker very light gray
  },
  contentWrapper: {
    flex: 1,
    maxWidth: 800, // MAGIC RESPONSIVE NUMBER FOR LAPTOPS
    width: '100%',
    alignSelf: 'center',
    padding: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xl,
    marginBottom: spacing.xl,
  },
  greeting: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  status: {
    color: colors.textSecondary,
    fontSize: 16,
    marginTop: 4,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBtn: {
    marginRight: spacing.md,
    padding: spacing.xs,
  },
  avatarPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.error,
    borderWidth: 2,
    borderColor: '#F8F9FA',
  },
  heroCard: {
    borderRadius: radius.xl,
    padding: spacing.xl,
    marginBottom: spacing.xl,
    ...shadows.card,
    shadowColor: '#FF4500', // Colored shadow!
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroTitle: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 16,
    fontWeight: '600',
  },
  heroAmount: {
    color: '#fff',
    fontSize: 48,
    fontWeight: '900',
    marginTop: spacing.sm,
    letterSpacing: -1,
  },
  heroDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginVertical: spacing.lg,
  },
  heroBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
  },
  heroSubAmount: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 2,
  },
  settleBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.round,
  },
  settleBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.md,
    letterSpacing: -0.5,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  seeAll: {
    color: colors.primary,
    fontWeight: 'bold',
    fontSize: 14,
  },
  pipelineCard: {
    backgroundColor: '#fff',
    borderRadius: radius.lg,
    padding: spacing.xl,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
    ...shadows.card,
  },
  pipelineStep: {
    alignItems: 'center',
    flex: 1,
  },
  pipelineCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  pipelineCount: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  pipelineLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  pipelineConnector: {
    height: 2,
    flex: 1,
    backgroundColor: colors.border,
    marginBottom: 24, // adjust to align with center of circles
  },
  milestoneCard: {
    backgroundColor: '#fff',
    borderRadius: radius.lg,
    padding: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
    ...shadows.card,
  },
  milestoneLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  milestoneTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
  },
  milestoneSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  milestoneCount: {
    fontSize: 24,
    fontWeight: '900',
    color: colors.text,
  },
  requestCard: {
    backgroundColor: '#fff',
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadows.card,
  },
  reqHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  reqIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
    marginRight: spacing.sm,
  },
  reqId: {
    fontWeight: '800',
    fontSize: 16,
    color: colors.text,
  },
  badge: {
    backgroundColor: colors.background,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.round,
  },
  badgeCod: {
    backgroundColor: colors.warning + '20',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.textSecondary,
  },
  badgeTextCod: {
    color: colors.warning,
  },
  locationContainer: {
    flexDirection: 'row',
    marginBottom: spacing.lg,
  },
  locationTimeline: {
    width: 20,
    alignItems: 'center',
    marginRight: spacing.sm,
    marginTop: 4,
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    backgroundColor: '#fff',
  },
  timelineLine: {
    width: 2,
    height: 24,
    backgroundColor: colors.border,
    marginVertical: 2,
  },
  locationDetails: {
    flex: 1,
  },
  locationText: {
    fontSize: 15,
    color: colors.text,
    fontWeight: '500',
  },
  reqFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  distanceText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
  },
  rejectBtn: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    justifyContent: 'center',
  },
  rejectBtnText: {
    color: colors.textSecondary,
    fontWeight: 'bold',
    fontSize: 14,
  },
  acceptBtn: {
    backgroundColor: colors.secondary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderRadius: radius.round,
    justifyContent: 'center',
  },
  acceptBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  emptyState: {
    padding: spacing.xxl,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderRadius: radius.lg,
    ...shadows.card,
  },
  emptyText: {
    marginTop: spacing.md,
    color: colors.textSecondary,
    fontSize: 16,
  }
});
