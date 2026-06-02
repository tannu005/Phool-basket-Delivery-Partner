import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Platform, Modal, TextInput, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, shadows } from '../theme';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';

const STATUS_FLOW = [
  { id: 'accepted', label: 'Order Accepted', apiStatus: 'accepted' },
  { id: 'reached_store', label: 'Reached Pickup Location', apiStatus: 'reached_store' },
  { id: 'picked_up', label: 'Order Picked Up', apiStatus: 'picked_up' },
  { id: 'out_for_delivery', label: 'Out for Delivery', apiStatus: null }, // Automatically set by backend
  { id: 'delivered', label: 'Delivered Successfully', apiStatus: 'delivered' },
];

export default function DeliveryWorkflowScreen({ route, navigation }) {
  const { order } = route.params;
  const { user, updateUser } = React.useContext(AuthContext);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [finishModalVisible, setFinishModalVisible] = useState(false);
  const [failModalVisible, setFailModalVisible] = useState(false);
  const [otpModalVisible, setOtpModalVisible] = useState(false);
  const [otp, setOtp] = useState('');
  const [earnedAmount, setEarnedAmount] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // init step based on order status
    if (order.status === 'SHIPPED') {
      setCurrentIndex(1); // At least accepted
    } else if (order.status === 'OUT_FOR_DELIVERY') {
      setCurrentIndex(3);
    }
  }, [order.status]);
  // Dynamically add a Collect Cash step before Delivery if COD
  const flowSteps = React.useMemo(() => {
    if (order.payment?.method === 'COD' || order.paymentMethod === 'COD') {
      const steps = [...STATUS_FLOW];
      steps.splice(4, 0, { id: 'collect_cash', label: `Collect ₹${order.pricing?.total || order.codAmount} Cash`, icon: 'cash', apiStatus: null });
      return steps;
    }
    return STATUS_FLOW;
  }, [order]);

  const handleNextStep = async () => {
    const nextStep = flowSteps[currentIndex + 1];
    if (!nextStep) return;

    if (nextStep.id === 'delivered' || nextStep.apiStatus === 'delivered') {
      // Trigger OTP flow
      setOtpModalVisible(true);
      return;
    }

    if (nextStep.apiStatus) {
      setLoading(true);
      try {
        await api.patch(`/delivery/orders/${order._id || order.id}/status`, { status: nextStep.apiStatus });
        setCurrentIndex(currentIndex + 1);
      } catch (e) {
        console.error('Failed to update status', e);
        Alert.alert('Error', e.response?.data?.message || 'Failed to update delivery status');
      } finally {
        setLoading(false);
      }
    } else {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const verifyOtpAndFinish = async () => {
    if (!otp || otp.length < 4) {
      Alert.alert('Error', 'Please enter a valid OTP');
      return;
    }
    setLoading(true);
    try {
      await api.post(`/delivery/orders/${order._id || order.id}/verify-otp`, { otp });
      setOtpModalVisible(false);
      setEarnedAmount(50); // Flat fee from backend logic
      setFinishModalVisible(true);
    } catch (e) {
      console.error('OTP verification failed', e);
      Alert.alert('Verification Failed', e.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleFail = () => {
    setFailModalVisible(true);
  };

  const confirmFail = () => {
    // Real API might have a 'cancel' or 'fail' endpoint.
    // For now we'll just close it.
    setFailModalVisible(false);
    navigation.navigate('Main', { screen: 'Dashboard' });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.navHeader}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Delivery Status</Text>
          <View style={{width: 48}} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerInfo}>
          <Text style={styles.orderId}>{order.orderNumber || order.id}</Text>
          <TouchableOpacity 
            style={styles.mapBtn}
            onPress={() => navigation.navigate('LiveTracking')}
          >
            <Ionicons name="map-outline" size={20} color={colors.primary} />
            <Text style={styles.mapBtnText}>View Map</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.timelineContainer}>
          {flowSteps.map((step, index) => {
            const isCompleted = index < currentIndex;
            const isCurrent = index === currentIndex;
            const isPending = index > currentIndex;

            let iconColor = colors.border;
            if (isCompleted) iconColor = colors.secondary;
            if (isCurrent) iconColor = colors.primary;

            return (
              <View key={step.id} style={styles.stepRow}>
                <View style={styles.stepIndicator}>
                  <View style={[
                    styles.dot, 
                    isCompleted && styles.dotCompleted,
                    isCurrent && styles.dotCurrent
                  ]}>
                    {isCompleted && <Ionicons name="checkmark" size={16} color="#fff" />}
                  </View>
                  {index < STATUS_FLOW.length - 1 && (
                    <View style={[
                      styles.line,
                      isCompleted && styles.lineCompleted
                    ]} />
                  )}
                </View>
                <View style={styles.stepContent}>
                  <Text style={[
                    styles.stepLabel,
                    isCurrent && styles.stepLabelCurrent,
                    isPending && styles.stepLabelPending
                  ]}>
                    {step.label}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
        {order.payment?.method === 'COD' || order.paymentMethod === 'COD' ? (
          <View style={styles.codBox}>
            <Ionicons name="cash" size={24} color={colors.warning} />
            <Text style={styles.codText}>COD Amount: ₹{order.pricing?.total || order.codAmount}</Text>
          </View>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        {currentIndex > 1 && currentIndex < STATUS_FLOW.length - 1 && (
          <TouchableOpacity style={styles.failBtn} onPress={handleFail}>
            <Text style={styles.failBtnText}>Fail Delivery</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.nextBtnWrapper} onPress={handleNextStep} disabled={loading}>
          <View style={[styles.nextBtn, { backgroundColor: colors.primary }]}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.nextBtnText}>
                {currentIndex === flowSteps.length - 1 ? 'FINISH' : 'UPDATE STATUS'}
              </Text>
            )}
          </View>
        </TouchableOpacity>
        </View>
      </View>

      {/* OTP Verification Modal */}
      <Modal visible={otpModalVisible} transparent={true} animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Ionicons name="keypad" size={60} color={colors.primary} style={{ marginBottom: 10 }} />
            <Text style={styles.modalTitle}>Verify OTP</Text>
            <Text style={styles.modalText}>Please enter the OTP sent to the customer to complete delivery.</Text>
            
            <TextInput
              style={styles.otpInput}
              keyboardType="number-pad"
              maxLength={4}
              value={otp}
              onChangeText={setOtp}
              placeholder="----"
              secureTextEntry
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalBtnCancel} onPress={() => setOtpModalVisible(false)}>
                <Text style={styles.modalBtnCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalBtnPrimary} onPress={verifyOtpAndFinish} disabled={loading}>
                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.modalBtnPrimaryText}>Verify</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Finish Delivery Modal */}
      <Modal visible={finishModalVisible} transparent={true} animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Ionicons name="checkmark-circle" size={60} color={colors.success} style={{ marginBottom: 10 }} />
            <Text style={styles.modalTitle}>Delivery Completed!</Text>
            <Text style={styles.modalText}>You successfully delivered the order and earned ₹{earnedAmount}.</Text>
            <Text style={styles.modalSubText}>Would you like to check your Earnings now?</Text>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalBtnCancel} onPress={() => {
                setFinishModalVisible(false);
                navigation.navigate('Main', { screen: 'Dashboard' });
              }}>
                <Text style={styles.modalBtnCancelText}>No, Dashboard</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalBtnPrimary} onPress={() => {
                setFinishModalVisible(false);
                navigation.navigate('Main', { screen: 'Earnings' });
              }}>
                <Text style={styles.modalBtnPrimaryText}>Yes, Earnings</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Fail Delivery Modal */}
      <Modal visible={failModalVisible} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Ionicons name="warning" size={60} color={colors.error} style={{ marginBottom: 10 }} />
            <Text style={styles.modalTitle}>Mark Failed</Text>
            <Text style={styles.modalText}>Are you sure you want to mark this delivery as failed?</Text>
            <Text style={styles.modalSubText}>This order will be removed from your active queue.</Text>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalBtnCancel} onPress={() => setFailModalVisible(false)}>
                <Text style={styles.modalBtnCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtnPrimary, { backgroundColor: colors.error }]} onPress={confirmFail}>
                <Text style={styles.modalBtnPrimaryText}>Yes, Fail</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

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
  scrollContent: {
    flex: 1,
  },
  headerInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  orderId: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
  },
  mapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.round,
  },
  mapBtnText: {
    marginLeft: spacing.xs,
    color: colors.primary,
    fontWeight: 'bold',
  },
  timelineContainer: {
    padding: spacing.xl,
  },
  stepRow: {
    flexDirection: 'row',
    minHeight: 60,
  },
  stepIndicator: {
    alignItems: 'center',
    width: 30,
  },
  dot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.background,
    borderWidth: 2,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  dotCompleted: {
    backgroundColor: colors.secondary,
    borderColor: colors.secondary,
  },
  dotCurrent: {
    borderColor: colors.primary,
    borderWidth: 4,
  },
  line: {
    width: 2,
    flex: 1,
    backgroundColor: colors.border,
    marginTop: -4,
    marginBottom: -4,
    zIndex: 1,
  },
  lineCompleted: {
    backgroundColor: colors.secondary,
  },
  stepContent: {
    flex: 1,
    paddingLeft: spacing.md,
    paddingTop: 2,
  },
  stepLabel: {
    fontSize: 16,
    color: colors.text,
  },
  stepLabelCurrent: {
    fontWeight: 'bold',
    color: colors.primary,
  },
  stepLabelPending: {
    color: colors.textSecondary,
  },
  codBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    margin: spacing.xl,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.warning,
  },
  codText: {
    marginLeft: spacing.sm,
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.warning,
  },
  footer: {
    flexDirection: 'row',
    padding: spacing.xl,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.card,
    paddingBottom: spacing.xxl * 1.5,
  },
  failBtn: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.xl,
    borderRadius: radius.md,
    alignItems: 'center',
    marginRight: spacing.md,
    minHeight: 64,
    justifyContent: 'center',
  },
  failBtnText: {
    color: colors.error,
    fontWeight: 'bold',
    fontSize: 18,
  },
  nextBtnWrapper: {
    flex: 2,
    borderRadius: radius.round,
    overflow: 'hidden',
    ...shadows.glow,
  },
  nextBtn: {
    padding: spacing.xl,
    alignItems: 'center',
    minHeight: 64,
    justifyContent: 'center',
  },
  nextBtnText: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 18,
    letterSpacing: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  modalContent: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.xl,
    alignItems: 'center',
    width: '100%',
    maxWidth: 400,
    ...shadows.card,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  modalText: {
    fontSize: 16,
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  modalSubText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  otpInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    width: '100%',
    padding: spacing.md,
    fontSize: 24,
    textAlign: 'center',
    marginBottom: spacing.xl,
    letterSpacing: 10,
    backgroundColor: colors.background,
  },
  modalBtnCancel: {
    flex: 1,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  modalBtnCancelText: {
    color: colors.textSecondary,
    fontWeight: 'bold',
  },
  modalBtnPrimary: {
    flex: 1,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
  },
  modalBtnPrimaryText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
